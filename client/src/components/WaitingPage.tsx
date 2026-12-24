import { PaperCard, CardTitle, PrimaryButton } from "./Paper";
import { UsersRound } from "lucide-react";
import SketchPad from "./SketchPad";

type Props = {
  room: string;
  playerCount: number;
  status: string;
  onRetry: (() => void) | undefined;
};

export default function WaitingRoom({ room, playerCount, status, onRetry }: Props) {
  return <div className="mx-auto my-8 grid max-w-md items-center gap-9 md:my-24 md:max-w-4xl md:grid-cols-2">
    <SketchPad blank />
    <section className="row-start-1 md:row-auto">
      <PaperCard>
        <CardTitle>{status ? "Room lobby" : "Waiting for players"}</CardTitle>
        <p className="mt-3 leading-relaxed wrap-anywhere text-muted">Ask a friend to enter <strong>{room}</strong> on the home page. The game starts with two players.</p>
        <p className="mt-6 flex items-center gap-2.5 border-t border-dashed border-rule pt-4 font-bold" role="status"><UsersRound size={19} />{status || `${playerCount} of 2 players ready`}</p>
        {onRetry && <PrimaryButton onClick={onRetry}>Retry join</PrimaryButton>}
      </PaperCard>
    </section>
  </div>;
}
