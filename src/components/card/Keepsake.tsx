"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Download, LoaderCircle } from "lucide-react";
import type { CardInput, ReplyInput } from "@/lib/cards";
import { GIFT_INFO } from "@/components/gifts/catalog";
import { GiftVisual } from "@/components/gifts/GiftArt";
import CardCover from "./CardCover";
import { InsideLeft, InsideRight } from "./CardInside";
import { COPYRIGHT } from "@/lib/brand";

export type KeepsakeReply = ReplyInput & { createdAt?: number };

const safe = (s: string) => s.replace(/[^\p{L}\p{N} _-]/gu, "").trim().replace(/\s+/g, "-").slice(0, 40) || "you";

/**
 * A picture of the card to keep: the cover, the message, the gift and (in the
 * sender's inbox) the replies, laid out on one sheet. Everything is drawn in
 * the browser, so nothing is sent anywhere to make it.
 */
function Sheet({ card, replies }: { card: CardInput; replies?: KeepsakeReply[] }) {
  const page = "relative h-[500px] w-[360px] shrink-0 overflow-hidden rounded-[8px] shadow-[0_24px_50px_-20px_rgba(0,0,0,0.7)]";
  return (
    <div className="w-[1240px] bg-[radial-gradient(120%_80%_at_50%_0%,#1d5a47_0%,#0b2e24_50%,#05140f_100%)] p-[48px] text-[16px] text-champagne">
      <div className="rounded-[28px] border border-gold/40 px-[40px] pb-[36px] pt-[32px]">
        <div className="text-center">
          <p className="font-mono text-[12px] uppercase tracking-[0.4em] text-gold">✦ Christmas 2026 ✦</p>
          <p className="mt-[10px] pb-[6px] font-display text-[44px] leading-[1.15] text-snow">
            A Christmas {card.gift ? "card & gift" : "card"} for <em className="text-gold-gradient">{card.to}</em>
          </p>
        </div>
        <div className="mt-[28px] flex justify-center gap-[24px] text-[16px]">
          <div className={page}>
            <CardCover template={card.template} />
          </div>
          <div className={page}>
            <InsideRight to={card.to} from={card.from} msg={card.message} title={card.title} emojis={card.emojis} />
          </div>
          {card.gift ? (
            <div className={`${page} flex flex-col items-center justify-center bg-[radial-gradient(closest-side,#1d5a47,#0e3a2d)] px-[28px] text-center`}>
              <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-gold">Your gift</p>
              <GiftVisual item={card.gift.item} className="mt-[12px] text-[16px]" />
              <p className="mt-[14px] pb-[4px] font-display text-[30px] italic leading-tight text-snow">{GIFT_INFO[card.gift.item].label}</p>
              <p className="mt-[6px] text-[14px] leading-snug text-champagne/80">{GIFT_INFO[card.gift.item].line}</p>
              {card.gift.secret.trim() && (
                <p className="mt-[16px] break-words rounded-[14px] bg-black/20 px-[14px] py-[10px] font-hand text-[19px] leading-snug text-champagne">“{card.gift.secret.trim()}”</p>
              )}
            </div>
          ) : (
            <div className={page}>
              <InsideLeft template={card.template} />
            </div>
          )}
        </div>

        {replies && replies.length > 0 && (
          <div className="mt-[32px]">
            <p className="text-center font-mono text-[12px] uppercase tracking-[0.35em] text-gold">Replies</p>
            <div className="mt-[14px] grid grid-cols-2 gap-[16px]">
              {replies.map((r, i) => (
                <div key={i} className="rounded-[18px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] px-[22px] py-[16px] text-[#2b2320]">
                  <p className="pb-[2px] font-script text-[30px] leading-[1.15] text-[#b3344f]">{r.name}</p>
                  <p className="mt-[4px] whitespace-pre-line break-words font-hand text-[19px] leading-snug">{r.message}</p>
                  {r.emojis.length > 0 && <p className="mt-[6px] text-[20px] tracking-widest">{r.emojis.join(" ")}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="mt-[28px] text-center font-hand text-[22px] text-champagne/85">
          With love from {card.from || "someone special"} to {card.to} · Christmas 2026
        </p>
        <p className="mt-[10px] text-center font-mono text-[11px] tracking-[0.2em] text-champagne/45">{COPYRIGHT}</p>
      </div>
    </div>
  );
}

/** "Save the card" button: draws the keepsake off-screen and downloads it as a PNG. */
export default function KeepsakeButton({ card, replies, label = "Save the card", className = "btn-ghost" }: { card: CardInput; replies?: KeepsakeReply[]; label?: string; className?: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const node = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!busy) return;
    let live = true;
    (async () => {
      try {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        const { toPng } = await import("html-to-image");
        const el = node.current!;
        // the first pass warms up fonts and images; the second is the real one
        await toPng(el, { pixelRatio: 1 });
        const url = await toPng(el, { pixelRatio: 2, backgroundColor: "#05140f" });
        if (!live) return;
        const a = document.createElement("a");
        a.href = url;
        a.download = `christmas-card-for-${safe(card.to)}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setFailed(false);
      } catch {
        if (live) setFailed(true);
      } finally {
        if (live) setBusy(false);
      }
    })();
    return () => {
      live = false;
    };
  }, [busy, card.to]);

  return (
    <>
      <button type="button" onClick={() => setBusy(true)} disabled={busy} className={className} data-keepsake>
        {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Download size={15} />} {busy ? "Saving…" : failed ? "Try saving again" : label}
      </button>
      {busy &&
        createPortal(
          // kept off-screen; only the inner sheet is captured
          <div aria-hidden className="pointer-events-none fixed left-[-20000px] top-0">
            <div ref={node}>
              <Sheet card={card} replies={replies} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
