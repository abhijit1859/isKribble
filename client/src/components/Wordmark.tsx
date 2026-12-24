const accents = ["-rotate-9 text-coral", "text-coral", "-rotate-6 text-pencil", "", "rotate-6", "", "rotate-5"];

export default function Wordmark({ compact = false }: { compact?: boolean }) {
  const size = compact ? "text-3xl sm:text-4xl md:text-5xl lg:text-6xl" : "text-7xl sm:text-8xl lg:text-9xl";
  return <h1 className={`flex w-fit shrink-0 -rotate-3 items-baseline pr-2 font-display leading-none font-black tracking-tighter text-paper italic ${size}`} aria-label="isKribble">
    {Array.from("isKribble", (letter, index) => <span aria-hidden="true" key={index}
      className={`inline-block [paint-order:stroke_fill] [-webkit-text-stroke:0.045em_var(--color-ink)] [text-shadow:0_.055em_var(--color-ink)] ${accents[index] ?? ""}`}>{letter}</span>)}
  </h1>;
}
