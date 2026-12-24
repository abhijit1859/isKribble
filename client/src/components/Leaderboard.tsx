import { ArrowRight, Trophy } from "lucide-react";
import { useState } from "react";
import type { Player } from "../utils/types";
import { PrimaryButton } from "./Paper";
import GameDialog from "./GameDialog";

type Props = {
  leaderboard: Player[];
  onContinue: () => void;
};

export default function LeaderboardModal({ leaderboard, onContinue }: Props) {
  const [voted, setVoted] = useState(false);

  function continueGame() {
    onContinue();
    setVoted(true);
  }

  return (
    <GameDialog title="Final scores">
      <ol className="mt-4">
        {leaderboard.map((player, index) => (
          <li
            className="flex items-center gap-3 border-b border-dashed border-rule p-2.5 first:bg-pencil/60"
            key={player.id}
          >
            <span
              className="w-6 font-mono font-bold"
              aria-label={`Rank ${index + 1}`}
            >
              {index === 0 ? <Trophy size={19} /> : index + 1}
            </span>

            <strong className="min-w-0 wrap-anywhere">{player.name}</strong>
            <small className="ml-auto whitespace-nowrap">
              {player.points} pts
            </small>
          </li>
        ))}
      </ol>

      <PrimaryButton disabled={voted} onClick={continueGame}>
        {voted ? "Waiting for other players…" : "Play again"}
        {!voted && <ArrowRight size={19} />}
      </PrimaryButton>
    </GameDialog>
  );
}
