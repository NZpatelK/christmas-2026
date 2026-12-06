"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { CLOSING_DAY } from "@/lib/cards";

/**
 * A warm little note on cream paper, used to tell people (kindly) that the
 * site is only here for Christmas. Rendered in a portal, closes on Escape or
 * a tap outside, and puts focus on its first button.
 */
export default function FriendlyNote({
  open,
  onClose,
  eyebrow,
  title,
  children,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow: string;
  title: ReactNode;
  children: ReactNode;
  actions: ReactNode;
}) {
  const sheet = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    sheet.current?.querySelector<HTMLElement>("[data-actions] button, [data-actions] a")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="note-title" data-friendly-note>
      <div className="absolute inset-0 animate-[fade-in_.35s_ease-out] bg-[#03061a]/65 backdrop-blur-md" onClick={onClose} />
      <div
        ref={sheet}
        className="relative max-h-[92svh] w-full max-w-md animate-[note-in_.5s_cubic-bezier(.2,.9,.25,1.15)] overflow-y-auto rounded-t-[28px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] px-6 pb-7 pt-8 text-center text-[#2b2320] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] sm:rounded-[28px] sm:px-8"
      >
        <div aria-hidden className="pointer-events-none absolute inset-[0.6rem] rounded-[22px] border border-[#d9c49a]/70" />
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-[#2b2320]/15 hover:bg-black/5">
          <X size={16} />
        </button>
        <div className="relative">
          <p className="text-5xl" aria-hidden>
            🎄
          </p>
          <p className="mt-3 font-mono text-[0.62rem] uppercase tracking-[0.3em] text-[#b3344f]">{eyebrow}</p>
          <h2 id="note-title" className="mt-1 font-display text-3xl leading-tight">
            {title}
          </h2>
          <div className="mx-auto mt-3 max-w-sm space-y-2.5 text-sm leading-relaxed text-[#2b2320]/80">{children}</div>
          <p className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-[#1f6b4f]/10 px-3.5 py-1.5 text-xs font-medium text-[#1f6b4f]">
            🗓️ Here until {CLOSING_DAY}
          </p>
          <div data-actions className="mt-6 flex flex-col items-stretch gap-2.5 sm:flex-row sm:justify-center">
            {actions}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Button styles that suit the cream note. */
export const notePrimary = "inline-flex items-center justify-center gap-2 rounded-full bg-[#b3344f] px-6 py-3 text-sm font-medium text-white shadow-[0_10px_30px_-10px_rgba(179,52,79,0.8)] hover:bg-[#9c2a42]";
export const noteGhost = "inline-flex items-center justify-center gap-2 rounded-full border border-[#2b2320]/20 px-5 py-3 text-sm text-[#2b2320] hover:bg-black/5";
