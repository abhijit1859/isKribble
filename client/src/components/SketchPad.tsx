import { useRef, useState, type PointerEvent } from "react";
import { Check, Pencil, RotateCcw, Shuffle } from "lucide-react";

import pencilRider from "../assets/runaway-pencil.webp";

const prompts = [
  "Give this little guy a parachute.",
  "Draw something soft to land on.",
  "Give the pencil a pair of wings.",
  "Draw a friend to catch that shoe.",
];

const inks = [
  { name: "Ink", color: "#252841" }, { name: "Blue", color: "#425bd8" },
  { name: "Coral", color: "#e66b56" }, { name: "Green", color: "#41846e" },
];

export default function SketchPad({ blank = false }: { blank?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const previous = useRef<{ x: number; y: number; id: number } | null>(null);
  const [ink, setInk] = useState(inks[0]);

  const [promptIndex, setPromptIndex] = useState(0);

  function clearStrokes() {
    const canvas = canvasRef.current;
    if (canvas) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }

  function stroke(event: PointerEvent<HTMLCanvasElement>, start = false) {
    const canvas = event.currentTarget;
    const ctx = canvas.getContext("2d");
    if (!ctx || (!start && previous.current?.id !== event.pointerId)) return;
    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) * canvas.width / rect.width;
    const y = (event.clientY - rect.top) * canvas.height / rect.height;
    if (start) canvas.setPointerCapture(event.pointerId);
    const from = start ? { x: x - 0.1, y } : previous.current!;
    ctx.strokeStyle = ink.color; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(from.x,from.y); ctx.lineTo(x,y); ctx.stroke();
    previous.current = { x, y, id: event.pointerId };
  }

  return <section className="relative mx-auto w-11/12 min-w-0 -rotate-3 border-2 border-ink bg-sheet bg-dots bg-size-[0.8rem_0.8rem] px-5 pt-6 pb-3 shadow-paper md:w-full" aria-label="Warm-up drawing pad">
    <div className="absolute -top-3 left-1/3 h-6 w-1/3 rotate-5 bg-tape" aria-hidden="true" />
    <div className="flex w-fit items-center gap-2 bg-sheet font-serif font-bold italic"><Pencil size={15} aria-hidden="true" /> {blank ? "Warm-up sketch" : "Finish the doodle"}</div>
    {!blank && <div className="mt-2 flex items-center justify-between gap-2">
      <p id="doodle-prompt" aria-live="polite" className="font-bold text-ink">{prompts[promptIndex]}</p>
      <button type="button" aria-label="Try another drawing prompt" title="Try another prompt"
        className="grid size-9 shrink-0 place-items-center rounded border border-ink bg-pencil"
        onClick={() => setPromptIndex(index => (index + 1) % prompts.length)}>
        <Shuffle size={17} aria-hidden="true" />
      </button>
    </div>}
    <div className="relative rotate-3">
      {!blank && <img src={pencilRider} alt="A wide-eyed ink monster losing a shoe as it clings to a flying pencil"
        draggable={false} className="pointer-events-none absolute bottom-1 left-0 h-3/4 w-4/5 object-contain" />}
      <canvas className="relative block h-auto w-full cursor-crosshair touch-none" width={800} height={500}
        ref={canvasRef} aria-describedby={blank ? undefined : "doodle-prompt"} aria-label="Practice drawing canvas"
        onPointerDown={e => stroke(e,true)} onPointerMove={e => stroke(e)}
        onLostPointerCapture={() => { previous.current = null; }} />
    </div>
    <div className="flex items-center justify-between border-t border-dashed border-rule pt-2">
      <div className="flex gap-2" role="group" aria-label="Pen color">
        {inks.map(option => <button className="grid size-7 place-items-center rounded-full border border-ink text-white" type="button" key={option.name} aria-label={option.name} aria-pressed={ink === option}
          onClick={() => setInk(option)} style={{ backgroundColor: option.color }}>
          {ink === option && <Check size={15} strokeWidth={3} aria-hidden="true" />}
        </button>)}
      </div>
      <button className="inline-flex min-h-9 items-center gap-1 bg-sheet px-1 text-sm font-bold" type="button" onClick={clearStrokes}><RotateCcw size={14} /> {blank ? "Clear" : "Reset"}</button>
    </div>
  </section>;
}
