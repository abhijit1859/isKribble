import { PaperCard, CardTitle } from "./Paper";
import { useEffect, useRef, type ReactNode } from "react";

export default function GameDialog({ title, children }: { title: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog ref={ref} className="fixed inset-0 m-auto max-h-[90dvh] w-11/12 max-w-md overflow-auto bg-transparent p-2 backdrop:bg-ink/80" aria-labelledby="game-dialog-title" onCancel={e => e.preventDefault()}>
    <PaperCard>
      <CardTitle id="game-dialog-title">{title}</CardTitle>
      {children}
    </PaperCard>
  </dialog>;
}
