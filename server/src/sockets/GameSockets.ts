import { randomUUID } from "node:crypto";
import { Server, Socket } from "socket.io";
import { GameService } from "../services/GameServices.js";
import { SessionService } from "../services/SessionServices.js";
import { RoomService } from "../services/RoomServices.js";
import { TimerManager } from "../managers/TimeManagers.js";
import { gameChannel, publicPlayer, type RoomData } from "../types/game.types.js";
import { MAX_ROUNDS, getRandomWords } from "../utils/const.js";

export class GameSocket {
  private activeSessions = new Map<string, string>();
  private rooms = new RoomService();
  private sessions = new SessionService();
  private game: GameService;

  constructor(private io: Server) {
    this.game = new GameService(io, this.rooms, new TimerManager());
    io.on("connection", socket => this.connect(socket));
  }

  private connect(socket: Socket) {
    const requested = socket.handshake.auth.sessionId;
    // A duplicated tab can inherit sessionStorage from its opener.
    const sessionId = typeof requested === "string" && requested && !this.activeSessions.has(requested)
      ? requested : randomUUID();
    this.activeSessions.set(sessionId, socket.id);
    socket.emit("session", { sessionId });
    let joinedRoom: string | undefined;
    socket.on("join-room", ({ roomId, name }) => {
      if (typeof roomId !== "string" || !roomId || typeof name !== "string" || !name) return;
      if (joinedRoom && joinedRoom !== roomId) return;
      joinedRoom = roomId;
      void this.rooms.run(roomId, async () => {
        try {
          await this.join(socket, roomId, name, sessionId);
        } catch (error) {
          socket.emit("join-error", "The server could not open this room. Check the server’s Redis connection and retry.");
          throw error;
        }
      });
    });

    const inRoom = (roomId: string, action: (room: RoomData) => Promise<void> | void) => {
      if (roomId !== joinedRoom || !socket.rooms.has(gameChannel(roomId))) return;
      void this.rooms.run(roomId, async () => {
        const room = await this.rooms.getRoom(roomId);
        if (room?.players.some(player => player.id === socket.id)) await action(room);
      });
    };
    const isDrawer = (room: RoomData) =>
      room.gameStarted && !room.turnEnded && room.players[room.drawerIndex]?.id === socket.id;

    socket.on("word-select", ({ roomId, word }) => inRoom(roomId, async room => {
      if (!isDrawer(room) || room.currentWord || !room.wordChoices?.includes(word)) return;
      room.currentWord = word;
      room.wordChoices = [];
      room.secondsLeft = 60;
      await this.rooms.saveRoom(room);
      this.io.to(gameChannel(roomId)).emit("word-length", { length: word.length });
      socket.emit("your-word", { word });
      this.game.startTimer(roomId);
    }));
    socket.on("draw-line", ({ roomId, line }) => {
      if (
        roomId !== joinedRoom ||
        !socket.rooms.has(gameChannel(roomId)) ||
        !this.game.isActiveDrawer(roomId, socket.id) ||
        !line ||
        ![line.x0, line.y0, line.x1, line.y1, line.width].every(Number.isFinite) ||
        typeof line.color !== "string"
      ) {
        return;
      }

      this.game.addLine(roomId, line);
      socket.to(gameChannel(roomId)).emit("draw-line", line);
    });

    socket.on("clear-canvas", ({ roomId }) => {
      if (
        roomId !== joinedRoom ||
        !socket.rooms.has(gameChannel(roomId)) ||
        !this.game.isActiveDrawer(roomId, socket.id)
      ) {
        return;
      }

      this.game.clearCanvas(roomId);
      this.io.to(gameChannel(roomId)).emit("clear-canvas");
    });
    socket.on("send-chat", ({ roomId, message }) => inRoom(roomId, async room => {
      const player = room.players.find(p => p.id === socket.id)!;
      if (isDrawer(room) || typeof message !== "string" || !message.trim()) return;
      if (!room.currentWord || message.trim().toLowerCase() !== room.currentWord.toLowerCase()) {
        this.io.to(gameChannel(roomId)).emit("receive-chat", { player: publicPlayer(player), message });
        return;
      }
      if (!room.gameStarted || room.correctGuessers.includes(sessionId)) return;
      room.correctGuessers.push(sessionId);
      player.points += room.secondsLeft * 2;
      await this.rooms.saveRoom(room);
      const connected = this.rooms.connectedPlayers(room);
      this.io.to(gameChannel(roomId)).emit("correct-guess", {
        player: publicPlayer(player), players: connected.map(publicPlayer)
      });
      if (connected.every(p => p === room.players[room.drawerIndex] || room.correctGuessers.includes(p.sessionId))) {
        await this.game.endTurn(room);
      }
    }));
    socket.on("continue-game", ({ roomId }) => inRoom(roomId, async room => {
      if (room.gameStarted || !room.continueVotes) return;
      if (!room.continueVotes.includes(sessionId)) room.continueVotes.push(sessionId);
      await this.rooms.saveRoom(room);
      if (this.rooms.connectedPlayers(room).every(p => room.continueVotes!.includes(p.sessionId))) {
        await this.game.startGame(room);
      }
    }));
    socket.on("disconnect", () => {
      this.activeSessions.delete(sessionId);
      if (joinedRoom) {
        const roomId = joinedRoom;
        void this.rooms.run(roomId, () => this.disconnect(socket, roomId));
      }
    });
  }

  private async join(socket: Socket, roomId: string, name: string, sessionId: string) {
    if (!socket.connected) return;
    const room: RoomData = await this.rooms.getRoom(roomId) ?? {
      id: roomId, players: [], gameStarted: false, drawerIndex: 0, currentWord: "",
      secondsLeft: 60, correctGuessers: [], currentRound: 1
    };
    const existing = room.players.find(p => p.sessionId === sessionId);
    if (existing) {
      existing.id = socket.id;
      existing.name = name;
    } else {
      room.players.push({ id: socket.id, sessionId, name, points: 0 });
    }
    if (room.gameStarted && !room.turnEnded && !room.currentWord && !room.wordChoices?.length) {
      room.wordChoices = getRandomWords();
    }
    await this.rooms.saveRoom(room);
    await this.sessions.saveSession(sessionId, roomId, name);
    await socket.join(gameChannel(roomId));
    const players = this.rooms.connectedPlayers(room).map(publicPlayer);
    const drawer = room.players[room.drawerIndex]!;
    const choosing = drawer.id === socket.id && !room.currentWord;
    let phase = "drawing";
    if (!room.gameStarted) phase = room.continueVotes ? "game-over" : "waiting";
    else if (room.turnEnded) phase = "end-turn";
    else if (choosing) phase = "word-choice";

    this.io.to(gameChannel(roomId)).emit("updated-players", players);
    socket.emit("room-state", {
      players, drawer: publicPlayer(drawer), gameStarted: room.gameStarted, phase,
      wordLength: room.currentWord.length, secondsLeft: room.secondsLeft,
      round: room.currentRound, maxRounds: MAX_ROUNDS, lines: this.game.lines(roomId),
      myWord: drawer.id === socket.id ? room.currentWord : "",
      wordChoices: phase === "word-choice" ? room.wordChoices : [],
      leaderboard: phase === "game-over" ? this.game.leaderboard(room) : []
    });
    if (!room.gameStarted && !room.continueVotes) await this.game.startGame(room);
  }

  private async disconnect(socket: Socket, roomId: string) {
    const room = await this.rooms.getRoom(roomId);
    if (!room) return;
    const index = room.players.findIndex(p => p.id === socket.id);
    if (index < 0) return;
    room.players[index]!.id = "";
    const connected = this.rooms.connectedPlayers(room);
    await this.rooms.saveRoom(room);
    this.io.to(gameChannel(roomId)).emit("updated-players", connected.map(publicPlayer));
    if (!room.gameStarted) return;
    if (connected.length < 2) {
      room.gameStarted = false;
      room.currentWord = "";
      this.game.stop(roomId);
      await this.rooms.saveRoom(room);
      this.io.to(gameChannel(roomId)).emit("game-stop");
    } else if (index === room.drawerIndex) {
      await this.game.endTurn(room);
    }
  }
}
