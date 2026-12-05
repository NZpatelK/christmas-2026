"use client";

import type { CardInput } from "@/lib/cards";
import CardCover from "@/components/card/CardCover";
import { InsideLeft, InsideRight } from "@/components/card/CardInside";
import { GiftVisual } from "@/components/gifts/GiftArt";
import { Present } from "@/components/card/Present";
import { EFFECT_INFO, GIFT_INFO } from "@/components/gifts/catalog";

export type PreviewView = "front" | "inside" | "gift";

/** A page of the card at its design size (360×500), scaled to whatever width it's given. */
function Page({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`relative aspect-[360/500] overflow-hidden [container-type:inline-size] ${className}`}>
      <div className="absolute inset-0" style={{ fontSize: "calc(100cqw * 16 / 360)" }}>
        {children}
      </div>
    </div>
  );
}

/** Live preview of the card (front, inside) and the gift, updating as you type. */
export default function CardPreview({ card, view, onView }: { card: CardInput; view: PreviewView; onView: (v: PreviewView) => void }) {
  const tabs: PreviewView[] = card.gift ? ["front", "inside", "gift"] : ["front", "inside"];
  const to = card.to.trim() || "Someone special";
  const from = card.from.trim() || "You";
  const msg = card.message.trim() || "Your message will appear here, in your own handwriting…";
  return (
    <div>
      <div role="tablist" aria-label="Preview" className="mx-auto mb-5 flex w-fit gap-1 rounded-full bg-black/25 p-1">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={view === t}
            onClick={() => onView(t)}
            className={`rounded-full px-4 py-1.5 text-xs capitalize transition-colors ${view === t ? "bg-gold text-night" : "text-champagne/70 hover:text-snow"}`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="grid min-h-[22rem] place-items-center" aria-live="polite">
        {view === "front" && (
          <Page className="w-[min(100%,17rem)] rounded-lg shadow-[0_30px_60px_-24px_rgba(0,0,0,0.85)]">
            <CardCover template={card.template} />
          </Page>
        )}
        {view === "inside" && (
          <div className="grid w-full max-w-[30rem] grid-cols-2 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.85)]">
            <Page className="rounded-l-lg">
              <InsideLeft template={card.template} />
            </Page>
            <Page className="rounded-r-lg">
              <InsideRight to={to} from={from} msg={msg} title={card.title} emojis={card.emojis} />
            </Page>
          </div>
        )}
        {view === "gift" && card.gift && (
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center justify-center gap-2 sm:gap-4">
              {/* the wrapped present, cropped from its 360×500 stage */}
              <div className="relative aspect-[360/408] w-[min(42vw,11.5rem)] overflow-hidden [container-type:inline-size]">
                <div className="absolute inset-x-0" style={{ fontSize: "calc(100cqw * 16 / 360)", top: "-3em", height: "31.25em" }}>
                  <Present template={card.template} box={card.gift.box} label={`For ${card.to.trim() || "you"}`} mystery={card.gift.item === "mystery"} />
                </div>
              </div>
              <span aria-hidden className="text-2xl text-gold/70">→</span>
              <div className="relative grid h-[min(36vw,10rem)] w-[min(36vw,10rem)] place-items-center rounded-full bg-[radial-gradient(circle,rgba(243,201,107,0.28),transparent_68%)]">
                <div className="text-[min(2.6vw,11px)]">
                  <GiftVisual item={card.gift.item} />
                </div>
              </div>
            </div>
            <p className="mt-2 font-display text-2xl text-snow">{GIFT_INFO[card.gift.item].label}</p>
            <p className="text-sm text-champagne/70">{GIFT_INFO[card.gift.item].line}</p>
            <p className="mt-3 flex flex-wrap justify-center gap-2 text-xs text-champagne/80">
              <span className="rounded-full bg-black/25 px-3 py-1">
                {EFFECT_INFO[card.gift.effect].icon} {EFFECT_INFO[card.gift.effect].label}
              </span>
              {card.gift.shake && <span className="rounded-full bg-black/25 px-3 py-1">🫨 Wriggles first</span>}
              {card.gift.secret.trim() && <span className="rounded-full bg-black/25 px-3 py-1">💌 Secret note</span>}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
