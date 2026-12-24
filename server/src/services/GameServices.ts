import { Server } from "socket.io";
import { MAX_ROUNDS, getRandomWords } from "../utils/const.js";
import { RoomService } from "./RoomServices.js";
import { TimerManager } from "../managers/TimeManagers.js";
import { gameChannel, publicPlayer, type RoomData } from "../types/game.types.js";

export class GameService {
  // Only the active turn needs a replay for players joining or reconnecting.
  private drawings = new Map<string, unknown[]>();
  private activeDrawers = new Map<string, string>();

  constructor(
    private io: Server,
    private rooms: RoomService,
    private timers: TimerManager
  ) {}

  isActiveDrawer(roomId: string, socketId: string) {
    return this.activeDrawers.get(roomId) === socketId;
  }

  lines(roomId: string) {
    return this.drawings.get(roomId) ?? [];
  }

  addLine(roomId: string, line: unknown) {
    const lines = this.lines(roomId);
    lines.push(line);
    this.drawings.set(roomId, lines);
  }

  clearCanvas(roomId: string) {
    this.drawings.delete(roomId);
  }

  stop(roomId: string) {
    this.timers.stopTimers(roomId);
    this.clearCanvas(roomId);
  }

  private schedule(roomId: string, delay: number, action: () => Promise<void>) {
    this.timers.schedule(roomId, delay, task => this.rooms.run(roomId, task), action);
  }

  startTimer(roomId: string) {
    const deadline = Date.now() + 60_000;
    const tick = async () => {
      const room = await this.rooms.getRoom(roomId);
      if (!room?.gameStarted || !room.currentWord) return;

      room.secondsLeft = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      await this.rooms.saveRoom(room);
      this.io.to(gameChannel(roomId)).emit("timer-tick", { secondsLeft: room.secondsLeft });
      if (room.secondsLeft === 0) await this.endTurn(room);
      else this.schedule(roomId, 1000, tick);
    };
    this.schedule(roomId, 1000, tick);
  }

  async startGame(room: RoomData) {
    if (room.gameStarted || this.rooms.connectedPlayers(room).length < 2) return;
    room.gameStarted = true;
    delete room.continueVotes;
    room.drawerIndex = room.players.findIndex(player => player.id !== "");
    room.currentRound = 1;
    for (const player of room.players) player.points = 0;
    this.io.to(gameChannel(room.id)).emit("game-start", {});
    await this.startTurn(room);
  }

  private async startTurn(room: RoomData) {
    const drawer = room.players[room.drawerIndex]!;
    room.correctGuessers = [];
    room.currentWord = "";
    room.secondsLeft = 60;
    room.turnEnded = false;
    room.wordChoices = getRandomWords();
    this.clearCanvas(room.id);
    this.activeDrawers.set(room.id, drawer.id);
    await this.rooms.saveRoom(room);
    const players = this.rooms.connectedPlayers(room).map(publicPlayer);
    this.io.to(gameChannel(room.id)).emit("updated-players", players);
    this.io.to(gameChannel(room.id)).emit("start-turn", {
      drawer: publicPlayer(drawer), round: room.currentRound, maxRounds: MAX_ROUNDS
    });
    this.io.to(drawer.id).emit("word-choices", { words: room.wordChoices });
  }

  async endTurn(room: RoomData) {
    if (!room.gameStarted || room.turnEnded) return;
    const word = room.currentWord;
    room.turnEnded = true;
    room.currentWord = "";
    room.wordChoices = [];
    await this.rooms.saveRoom(room);
    this.io.to(gameChannel(room.id)).emit("end-turn", {
      word, players: this.rooms.connectedPlayers(room).map(publicPlayer)
    });

    this.schedule(room.id, 3000, async () => {
      const next = await this.rooms.getRoom(room.id);
      if (!next?.gameStarted || !next.turnEnded) return;
      const nextIndex = next.players.findIndex((p, i) => i > next.drawerIndex && p.id !== "");
      if (nextIndex >= 0) {
        next.drawerIndex = nextIndex;
      } else if (next.currentRound < MAX_ROUNDS) {
        next.currentRound++;
        next.drawerIndex = next.players.findIndex(p => p.id !== "");
        this.io.to(gameChannel(next.id)).emit("new-round", { round: next.currentRound });
      } else {
        next.gameStarted = false;
        next.continueVotes = [];
        this.stop(next.id);
        await this.rooms.saveRoom(next);
        this.io.to(gameChannel(next.id)).emit("game-over", { leaderboard: this.leaderboard(next) });
        return;
      }
      await this.startTurn(next);
    });
  }

  leaderboard(room: RoomData) {
    return this.rooms.connectedPlayers(room).map(publicPlayer).sort((a, b) => b.points - a.points);
  }
}
