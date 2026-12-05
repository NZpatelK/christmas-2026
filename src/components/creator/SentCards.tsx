"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, Inbox, Trash2, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { inboxKey, removeSent, useSentCards } from "./sent";

const fmt = new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" });

/** A drawer listing the cards sent from this browser, with how many replies each has. */
export default function SentCards({ onClose }: { onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const sent = useSentCards();
  const [counts, setCounts] = useState<Record<string, number | "?">>({});

  useGSAP(
    () => {
      gsap.from("[data-scrim]", { autoAlpha: 0, duration: 0.3 });
      gsap.from("[data-drawer]", { xPercent: 100, duration: 0.6, ease: "expo.out" });
    },
    { scope: root },
  );

  useEffect(() => {
    const ctrl = new AbortController();
    sent.forEach((c) => {
      fetch(`/api/cards/${c.id}/replies`, { headers: { "x-inbox-key": inboxKey(c.inboxPath) }, signal: ctrl.signal })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((d: { replies: unknown[] }) => setCounts((m) => ({ ...m, [c.id]: d.replies.length })))
        .catch(() => !ctrl.signal.aborted && setCounts((m) => ({ ...m, [c.id]: "?" })));
    });
    return () => ctrl.abort();
  }, [sent]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div ref={root} className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="sent-title">
      <div data-scrim className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <aside data-drawer className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col overflow-y-auto bg-[#0b2e24] p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 id="sent-title" className="font-display text-3xl text-snow">
            Cards you&apos;ve sent
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="btn-ghost !p-2.5">
            <X size={16} />
          </button>
        </div>
        <p className="mt-2 text-sm text-champagne/60">Saved in this browser only. Bookmark an inbox link to read replies anywhere.</p>
        <ul className="mt-6 flex flex-col gap-3">
          {sent.map((c) => {
            const n = counts[c.id];
            return (
              <li key={c.id} className="frost flex items-center gap-3 rounded-2xl p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-xl text-snow">For {c.to}</p>
                  <p className="text-xs text-champagne/55">
                    {fmt.format(c.createdAt)} ·{" "}
                    {n === undefined ? "checking…" : n === "?" ? "unavailable" : n === 0 ? "no replies yet" : (
                      <span className="font-semibold text-gold">
                        {n} {n === 1 ? "reply" : "replies"} 💌
                      </span>
                    )}
                  </p>
                </div>
                <a href={c.inboxPath} className="btn-glow !px-3.5 !py-2.5 text-xs" aria-label={`Open inbox for the card to ${c.to}`}>
                  <Inbox size={14} /> Inbox
                </a>
                <a href={c.path} target="_blank" rel="noopener" className="btn-ghost !p-2.5" aria-label={`View the card to ${c.to}`}>
                  <ExternalLink size={14} />
                </a>
                <button type="button" onClick={() => removeSent(c.id)} className="btn-ghost !p-2.5" aria-label={`Forget the card to ${c.to}`}>
                  <Trash2 size={14} />
                </button>
              </li>
            );
          })}
        </ul>
        {sent.length === 0 && <p className="mt-10 text-center text-champagne/60">Nothing here yet.</p>}
      </aside>
    </div>
  );
}
