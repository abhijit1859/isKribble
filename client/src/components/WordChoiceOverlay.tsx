import { Pencil } from "lucide-react";
import GameDialog from "./GameDialog";

type Props = {
  words: string[];
  onSelect: (word: string) => void;
};

export default function WordChoiceOverlay({ words, onSelect }: Props) {
  return (
    <GameDialog title="Choose your word">
      <p className="mt-3 text-muted">Pick one to draw for the room.</p>

      <div className="mt-5 grid gap-2.5">
        {words.map((word) => (
          <button
            className="flex items-center gap-2 rounded border border-ink bg-sheet px-4 py-3 font-bold shadow-button hover:bg-pencil focus-visible:bg-pencil"
            key={word}
            onClick={() => onSelect(word)}
          >
            <Pencil size={16} />
            {word}
          </button>
        ))}
      </div>
    </GameDialog>
  );
}
