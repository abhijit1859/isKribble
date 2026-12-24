#  isKribble — Real-Time Multiplayer Drawing Game

> A blazing-fast, Redis-powered, socket-based multiplayer drawing & guessing game backend. Built with Node.js, Socket.IO, and Redis.

---

## ✨ Features

- 🔌 **Real-time communication** via Socket.IO
- 🧠 **Persistent game state** stored in Redis (survives restarts & reconnects)
- 🔄 **Session-based reconnection** — players rejoin seamlessly and keep their points
- ⏱️ **Server-side timers** — countdown is authoritative, never trust the client
- 🎯 **Automatic turn & round management**
- 🏆 **Leaderboard generation** at game end
- 🌐 **CORS-ready** for separate frontend deployment

---

## 🚀 Getting Started

Use Node.js 22.12 or later. Install the client and server dependencies from the repository root.

```bash
npm ci --prefix server
npm ci --prefix client
docker compose -f server/docker-compose.yaml up -d redis
```

Create `server/.env` with the local Redis URL and the browser origin.

```env
REDIS_URL=redis://localhost:6379
PORT=3000
FRONTEND_URL=http://localhost:5173
```

Copy `client/.env.example` to `client/.env.local` and set `VITE_SERVER_URL` to the backend origin. Vite uses it for the local Socket.IO proxy, and the browser uses it to connect to the backend. Restart Vite after changing the value. Run the server and client in separate terminals.

```bash
npm --prefix server run build && npm --prefix server start
```

```bash
npm --prefix client run dev
```

## 📡 API Reference

### Socket.IO Events

#### Client → Server (Emitted by clients)

| Event | Payload | Description |
|-------|---------|-------------|
| `join-room` | `{ roomId, name }` | Join or create a room and register as a player |
| `word-select` | `{ roomId, word }` | Drawer selects a word from the given choices |
| `draw-line` | `{ roomId, line }` | Send a drawing segment (drawer only) |
| `clear-canvas` | `{ roomId }` | Clear the canvas for everyone (drawer only) |
| `send-chat` | `{ roomId, message }` | Send a chat message or a guess |

#### Server → Client (Emitted by server)

| Event | Payload | Description |
|-------|---------|-------------|
| `room-state` | `{ players, gameStarted, drawer, wordLength, secondsLeft }` | Full state snapshot sent on join/reconnect |
| `updated-players` | `Player[]` | Broadcast when the player list changes |
| `game-start` | `{}` | Game has officially begun |
| `start-turn` | `{ drawer, round, maxRounds }` | A new turn starts |
| `word-choices` | `{ words: string[] }` | Sent **only** to the drawer with word options |
| `your-word` | `{ word }` | Sent **only** to the drawer after selection |
| `word-length` | `{ length: number }` | Sent to all players (excluding drawer) |
| `timer-tick` | `{ secondsLeft: number }` | Fires every second during a turn |
| `draw-line` | `Line` | Relays drawing data to non-drawer players |
| `clear-canvas` | — | Tells all clients to wipe their canvas |
| `receive-chat` | `{ message, player }` | A regular chat message (wrong/non-guess) |
| `correct-guess` | `{ player, players }` | A player guessed the word correctly |
| `end-turn` | `{ word, players }` | Turn ended; reveals the word and current scores |
| `new-round` | `{ round }` | A new round has started |
| `game-over` | `{ leaderboard: Player[] }` | Game ended; sorted leaderboard |
| `game-stop` | — | Game aborted (too few players) |

---

## 🗂️ Project Structure

```
.
├── client/                # React and Vite frontend
│   └── src/hooks/         # Socket connection and game state
└── server/                # Express and Socket.IO backend
    └── src/
        ├── server.ts      # HTTP server entry point
        ├── sockets/       # Room membership and player actions
        ├── services/      # Game rules and Redis persistence
        └── utils/const.ts # Word bank and round limit
```

---

## 🧩 Data Models

### `Player`

```ts
type Player = {
  id: string;        // Socket ID (changes on reconnect)
  sessionId: string; // Stable UUID stored client-side
  name: string;
  points: number;
};
```

### `RoomData`

```ts
type RoomData = {
  id: string;
  players: Player[];
  gameStarted: boolean;
  drawerIndex: number;    // Index into players[]
  currentWord: string;
  secondsLeft: number;
  correctGuessers: string[]; // Session IDs of correct guessers
  currentRound: number;
};
```

---

## 🔐 Session & Reconnection

The server assigns each browser tab a session ID. The tab keeps it in session storage. On reconnect, they pass the same session ID, and the server:

1. Finds the player by `sessionId` in the room
2. Updates their socket ID to the new connection
3. Restores their **points** and **game position**

After a temporary connection loss, the client automatically rejoins and receives the current round, timer, and canvas. After a page refresh, enter the same room again. If fewer than two players remain connected, the match stops.

---

## ⚙️ Game Flow

```
Join Room → Auto-start (2+ players) → Start Turn → Drawer picks word
    → 60s countdown → Guessers send chat
    → Correct guess? → Award points → All guessed? → End turn early
    → Timer expires → End turn → Next drawer
    → All drew? → Next round (or Game Over)
```

---

## 🌍 Deployment Notes

- Redis TTL is set to **5 minutes** per room — rooms auto-expire
- Timers live **in-memory** on the server; a server restart resets active timers (but room state survives in Redis)
- For production, use a process manager like **PM2** to minimize downtime

---

