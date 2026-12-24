import { GamePage, PaperCard, CardTitle, PrimaryButton } from "./Paper";
import { useRef, useState, type FormEvent } from "react";
import { ArrowRight, UsersRound } from "lucide-react";
import Wordmark from "./Wordmark";
import SketchPad from "./SketchPad";
const field = "h-11 w-full min-w-0 rounded border border-muted bg-sheet px-3 text-base aria-invalid:border-red-700";

type FormErrors = { name?: string; room?: string };

export default function JoinScreen({ onJoin }: { onJoin: (name: string, room: string) => void }) {
  const [name, setName] = useState("");
  const [room, setRoom] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const nameInput = useRef<HTMLInputElement>(null);
  const roomInput = useRef<HTMLInputElement>(null);

  function join(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next: FormErrors = {};
    if (name.trim().length < 3) next.name = "Use a name with at least 3 characters.";
    if (room.trim().length < 4) next.room = "Use a room name with at least 4 characters.";
    setErrors(next);
    if (next.name || next.room) {
      (next.name ? nameInput : roomInput).current?.focus();
      return;
    }
    onJoin(name.trim(), room.trim());
  }

  return (
    <GamePage>
      <div className="mx-auto flex min-h-full max-w-md flex-col justify-center px-5 py-7 md:h-full md:max-w-5xl md:px-10 md:py-8">
        <header className="mb-6 flex flex-col items-center self-center text-center text-paper md:mb-8">
          <Wordmark />
          <p className="mt-4 font-mono text-sm font-semibold tracking-wide">A drawing &amp; guessing game</p>
        </header>
        <div className="grid items-center gap-7 md:grid-cols-2">
          <SketchPad />
          <section className="row-start-1 md:row-auto" aria-labelledby="join-heading">
            <PaperCard>
              <div className="mb-5 flex items-baseline justify-between gap-2">
                <CardTitle id="join-heading">Join a room</CardTitle>
                <span className="inline-flex items-center gap-1 whitespace-nowrap font-mono text-xs"><UsersRound size={16} aria-hidden="true" /> 2+ players</span>
              </div>
              <form className="grid" onSubmit={join} noValidate>
                <label className="mb-1.5 text-sm font-bold" htmlFor="player-name">Your name</label>
                <input className={field} ref={nameInput} id="player-name" autoComplete="nickname" maxLength={12}
                  value={name} placeholder="e.g. Pickle" aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  onChange={e => { setName(e.target.value); setErrors(prev => ({ ...prev, name: undefined })); }} />
                {errors.name && <p className="mt-1 text-sm text-red-800" id="name-error">{errors.name}</p>}
                <label className="mt-4 mb-1.5 text-sm font-bold" htmlFor="room-name">Room name</label>
                <input className={field} ref={roomInput} id="room-name" autoCapitalize="none" spellCheck={false}
                  value={room} placeholder="e.g. pencil-club" aria-invalid={!!errors.room}
                  aria-describedby={errors.room ? "room-error room-help" : "room-help"}
                  onChange={e => { setRoom(e.target.value); setErrors(prev => ({ ...prev, room: undefined })); }} />
                {errors.room && <p className="mt-1 text-sm text-red-800" id="room-error">{errors.room}</p>}
                <p className="mt-1.5 text-sm text-muted" id="room-help">Pick a room name and share it with a friend.</p>
                <PrimaryButton type="submit">Enter room <ArrowRight size={22} aria-hidden="true" /></PrimaryButton>
              </form>
            </PaperCard>
          </section>
        </div>
      </div>
    </GamePage>
  );
}
