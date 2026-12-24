import { PaperPanel, PanelHeading } from "./Paper";
import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import type { ChatMessage } from "../utils/types";

type Props = { messages: ChatMessage[]; isDrawer: boolean; onSend: (msg: string) => void };

export default function ChatPanel({messages, isDrawer, onSend}: Props) {
  const [input, setInput] = useState("");
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => { if (log.current) log.current.scrollTop = log.current.scrollHeight; }, [messages]);

  return <PaperPanel className="flex h-60 flex-col self-stretch md:h-auto md:min-h-60 lg:col-start-3 lg:row-start-1">
    <PanelHeading><MessageCircle size={18} />Guessbook</PanelHeading>
    <div className="min-h-24 flex-1 space-y-2 overflow-y-auto px-3 py-2 text-sm wrap-anywhere" role="log" aria-label="Chat and guesses" ref={log}>
      {messages.map((msg, i) => {
        if (msg.type === "system") return <p className="font-serif text-muted italic" key={i}>{msg.message}</p>;
        if (msg.type === "correct") return <p className="rounded bg-green-100 px-2 py-1.5" key={i}><strong>{msg.player.name}</strong> guessed the word!</p>;
        return <p key={i}><strong>{msg.player.name}</strong> {msg.message}</p>;
      })}
    </div>
    <form className="flex gap-1.5 border-t border-dashed border-rule p-2.5" onSubmit={e => {
      e.preventDefault();
      if (isDrawer || !input.trim()) return;
      onSend(input.trim());
      setInput("");
    }}>
      <input className="h-10 w-0 min-w-0 flex-1 rounded border border-muted bg-sheet px-2 text-base" aria-label="Your guess" value={input} disabled={isDrawer} placeholder={isDrawer ? "You’re drawing…" : "Type a guess…"} onChange={e => setInput(e.target.value)} />
      <button className="grid w-10 place-items-center rounded border border-ink bg-pencil" type="submit" disabled={isDrawer || !input.trim()} aria-label="Send guess"><Send size={17} /></button>
    </form>
  </PaperPanel>;
}
