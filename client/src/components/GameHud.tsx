import { Clock3 } from "lucide-react";
import { PaperPanel } from "./Paper";

type Props = {
  round: number;
  maxRounds: number;
  secondsLeft: number;
  wordLength: number;
  isDrawer: boolean;
  myWord: string;
  ended: boolean;
};

export default function GameHUD({
  round,
  maxRounds,
  secondsLeft,
  wordLength,
  isDrawer,
  myWord,
  ended,
}: Props) {
  let clue = "Choosing a word…";

  if (ended) {
    clue = "Turn complete";
  } else if (isDrawer && myWord) {
    clue = myWord;
  } else if (wordLength) {
    clue = Array(wordLength).fill("_").join(" ");
  }

  const timerColor = secondsLeft <= 10 ? "bg-coral" : "bg-violet-100";

  return (
    <PaperPanel
      className="mb-3 flex shrink-0 items-center justify-between gap-2 p-2 md:gap-3 md:px-4 md:py-2"
      aria-label="Turn information"
    >
      <div className="flex items-center gap-1 whitespace-nowrap font-mono text-xs font-bold md:gap-2 md:text-sm">
        Round
        <strong className="-rotate-2 rounded border border-ink bg-pencil px-2 py-1">
          {round}/{maxRounds}
        </strong>
      </div>

      <div className="min-w-0 text-center">
        {wordLength > 0 && !ended && (
          <small className="block font-mono text-xs text-muted">
            {isDrawer ? "Your word" : `${wordLength} letters`}
          </small>
        )}
        <strong className="wrap-anywhere md:text-xl">{clue}</strong>
      </div>

      <div
        className={`flex items-center gap-1 rounded border border-ink px-2 py-1 font-mono text-sm font-bold tabular-nums ${timerColor}`}
        aria-label={`${secondsLeft} seconds remaining`}
      >
        <Clock3 size={17} />
        {secondsLeft}s
      </div>
    </PaperPanel>
  );
}
