import type { ComponentProps, ReactNode } from "react";

export function GamePage({ children }: { children: ReactNode }) {
  return <main className="h-dvh overflow-x-hidden overflow-y-auto bg-cobalt bg-grid bg-size-[2rem_2rem] font-sans text-ink">{children}</main>;
}

export function PaperPanel({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`min-w-0 rounded-paper border-2 border-ink bg-paper shadow-paper ${className}`} {...props} />;
}

export function PanelHeading({ children }: { children: ReactNode }) {
  return <h2 className="flex min-h-12 items-center gap-2 border-b border-dashed border-rule px-3.5 py-2 font-serif text-xl font-bold italic">{children}</h2>;
}

export function PaperCard({ children }: { children: ReactNode }) {
  return <div className="relative rounded-paper border-2 border-ink bg-paper px-5 pt-9 pb-7 text-ink shadow-stack md:px-8">
    <div aria-hidden="true" className="absolute top-3 left-4 flex gap-2">
      {[0, 1, 2].map(hole => <i className="size-1.5 rounded-full bg-cobalt" key={hole} />)}
    </div>
    {children}
  </div>;
}

export function CardTitle({ children, id }: { children: ReactNode; id?: string }) {
  return <h2 id={id} className="text-3xl leading-tight font-black tracking-tighter md:text-4xl">{children}</h2>;
}

export function PrimaryButton(props: Omit<ComponentProps<"button">, "className">) {
  return <button className="mt-6 flex min-h-12 w-full items-center justify-between rounded-paper border-2 border-ink bg-pencil px-4 py-2 text-lg font-extrabold shadow-button enabled:hover:brightness-105 enabled:active:translate-y-0.5 enabled:active:shadow-none" {...props} />;
}
