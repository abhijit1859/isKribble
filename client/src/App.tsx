import { GamePage } from "./components/Paper";
import Wordmark from "./components/Wordmark";

import ChatPanel from "./components/ChatBox";
import DrawingCanvas from "./components/DrawingCanvas";
import GameHUD from "./components/GameHud";
import JoinScreen from "./components/JoinScreen";
import PlayerList from "./components/PlayerList";
import WordChoiceOverlay from "./components/WordChoiceOverlay";
import WaitingRoom from "./components/WaitingPage";

import { useSocket } from "./hooks/useSocket";
import LeaderboardModal from "./components/Leaderboard";

function App() {
  const {
    myId,
    phase,
    joinRoom,
    roomId,
    joinStatus,
    joinFailed,
    retryJoin,
    messages,
    drawer,
    sendChat,
    players,
    lines,
    sendLine,
    selectWord,
    wordChoices,
    round,
    maxRounds,
    secondsLeft,
    myWord,
    wordLength,
    continueGame,
    leaderboard
  } = useSocket();

  const amIDrawing = drawer?.id === myId;

  if (phase === "join") {
    return <JoinScreen onJoin={joinRoom} />;
  }

  return (
    <GamePage>
      <div className="mx-auto flex min-h-full w-full max-w-screen-2xl flex-col px-3 pt-3 pb-5 md:h-full md:min-h-0 md:px-8 md:pt-3 md:pb-4">
        <header className="mb-3 flex shrink-0 items-center justify-between gap-4 text-paper">
          <Wordmark compact />
          <p className="min-w-0 max-w-3/5 font-mono text-sm wrap-anywhere">Room <strong className="text-pencil">{roomId}</strong></p>
        </header>
        {phase === "waiting" ? (
          <WaitingRoom room={roomId} playerCount={players.length} status={joinStatus} onRetry={joinFailed ? retryJoin : undefined} />
        ) : (
          <>
            <GameHUD round={round} maxRounds={maxRounds} secondsLeft={secondsLeft}
              wordLength={wordLength} isDrawer={amIDrawing} myWord={myWord} ended={phase === "end-turn"} />
            <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[2fr_1fr] lg:min-h-0 lg:flex-1 lg:grid-cols-[minmax(9rem,0.7fr)_minmax(0,2.5fr)_minmax(13rem,1fr)]">
              <DrawingCanvas isDrawer={amIDrawing && phase === "drawing"} lines={lines} onDraw={sendLine}
                title={amIDrawing ? "Your sketch" : `${drawer?.name ?? "Player"}’s sketch`} />
              <ChatPanel messages={messages} isDrawer={amIDrawing} onSend={sendChat} />
              <PlayerList players={players} drawerId={drawer?.id ?? ""} myId={myId} />
            </div>
          </>
        )}
        {phase === "word-choice" && amIDrawing && wordChoices.length > 0 &&
          <WordChoiceOverlay words={wordChoices} onSelect={selectWord} />}
        {phase === "game-over" && <LeaderboardModal leaderboard={leaderboard} onContinue={continueGame} />}
      </div>
    </GamePage>
  );
}

export default App;
