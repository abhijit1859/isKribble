import { UsersRound } from "lucide-react";
import type { Player } from "../utils/types";
import Avatar from "./Avatar";
import { PanelHeading, PaperPanel } from "./Paper";

type Props = {
  players: Player[];
  drawerId: string;
  myId: string;
};

export default function PlayerList({ players, drawerId, myId }: Props) {
  const sortedPlayers = [...players].sort(
    (first, second) => second.points - first.points,
  );

  return (
    <PaperPanel className="md:col-span-2 lg:col-span-1 lg:col-start-1 lg:row-start-1">
      <PanelHeading>
        <UsersRound size={18} />
        Players
        <small className="ml-auto font-mono text-xs not-italic">
          {players.length}
        </small>
      </PanelHeading>

      <ol className="grid max-h-[55vh] overflow-auto px-3 sm:grid-cols-2 sm:gap-x-4 lg:grid-cols-1">
        {sortedPlayers.map((player) => {
          const isCurrentPlayer = player.id === myId;
          const isDrawer = player.id === drawerId;

          return (
            <li
              className="flex items-center gap-2 border-b border-dotted border-rule py-3 text-sm last:border-0"
              key={player.id}
            >
              <Avatar name={player.name} size={32} />

              <div className="min-w-0 wrap-anywhere">
                <strong>{player.name}</strong>
                {isCurrentPlayer && <small> (you)</small>}
                {isDrawer && (
                  <em className="block font-serif text-xs text-cobalt">
                    Drawing
                  </em>
                )}
              </div>

              <span className="ml-auto whitespace-nowrap font-mono text-xs">
                {player.points} pts
              </span>
            </li>
          );
        })}
      </ol>
    </PaperPanel>
  );
}
