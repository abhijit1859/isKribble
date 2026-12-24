import { redis } from "../config/redis.js";
import type { RoomData } from "../types/game.types.js";
 
export class RoomService {
  // Timers and socket handlers share a single game server. Run each room's
  // read/modify/write operations in arrival order, including delayed callbacks.
  private pending = new Map<string, Promise<void>>();

  run(roomId: string, action: () => Promise<void>) {
    const previous = this.pending.get(roomId) ?? Promise.resolve();
    const next = previous.then(action).catch(error => {
      console.error("Room action failed", error);
    });
    this.pending.set(roomId, next);
    return next.finally(() => {
      if (this.pending.get(roomId) === next) this.pending.delete(roomId);
    });
  }

  private ROOM_TTL = 60 * 5;

  private roomKey(roomId: string) {
    return `room:${roomId}`;
  }

  async getRoom(roomId: string): Promise<RoomData | null> {
    const raw = await redis.get(this.roomKey(roomId));

    if (!raw) return null;
    const room: RoomData = JSON.parse(raw);
    // Older rooms tracked guesses and replay votes by the transient socket ID.
    const sessions = new Map(room.players.map(player => [player.id, player.sessionId]));
    room.correctGuessers = room.correctGuessers.map(id => sessions.get(id) ?? id);
    if (room.continueVotes) {
      room.continueVotes = room.continueVotes.map(id => sessions.get(id) ?? id);
    }
    return room;
  }

  async saveRoom(room: RoomData) {
    await redis.set(
      this.roomKey(room.id),
      JSON.stringify(room),
      {
        EX: this.ROOM_TTL,
      }
    );
  }

  connectedPlayers(room: RoomData) {
    return room.players.filter((p) => p.id !== "");
  }
}