"use client";

import { BOX_IDS, EFFECTS, EMOJI_GIFTS, ILLUSTRATED_GIFTS, LIMITS, type Gift, type GiftItem, type TemplateId } from "@/lib/cards";
import { BOXES, BoxSwatch } from "@/components/card/boxes";
import { audio } from "@/lib/audio";
import { GiftVisual } from "@/components/gifts/GiftArt";
import { EFFECT_INFO, GIFT_INFO } from "@/components/gifts/catalog";
import Field, { inputCls } from "./Field";

type Kind = "none" | "emoji" | "cuddly" | "mystery";
const KINDS: { id: Kind; label: string; icon: string; blurb: string }[] = [
  { id: "none", label: "Just the card", icon: "💌", blurb: "Keep it simple" },
  { id: "emoji", label: "Emoji gift", icon: "🎁", blurb: "A little symbol" },
  { id: "cuddly", label: "Cuddly friend", icon: "🧸", blurb: "Illustrated & animated" },
  { id: "mystery", label: "Mystery box", icon: "❓", blurb: "Even you won't know" },
];

const kindOf = (g: Gift | null): Kind => (!g ? "none" : g.item === "mystery" ? "mystery" : (ILLUSTRATED_GIFTS as readonly string[]).includes(g.item) ? "cuddly" : "emoji");
const DEFAULT: Record<Exclude<Kind, "none">, GiftItem> = { emoji: "🎁", cuddly: "teddy", mystery: "mystery" };

/** Step 3: no gift, an emoji, a cuddly illustrated friend or a mystery, plus how it opens. */
export default function GiftSelector({ gift, template, onChange, error }: { gift: Gift | null; template: TemplateId; onChange: (g: Gift | null) => void; error?: string }) {
  const kind = kindOf(gift);
  const base: Gift = gift ?? { item: "🎁", effect: "confetti", shake: true, secret: "", box: "classic" };
  const set = (patch: Partial<Gift>) => onChange({ ...base, ...patch });

  const chooseKind = (k: Kind) => {
    audio.play("click");
    if (k === "none") onChange(null);
    else if (k !== kind) set({ item: DEFAULT[k] });
  };

  const items: readonly GiftItem[] = kind === "emoji" ? EMOJI_GIFTS : kind === "cuddly" ? ILLUSTRATED_GIFTS : [];

  return (
    <div className="flex flex-col gap-6">
      <fieldset>
        <legend className="text-sm font-medium text-snow">Add a gift?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              aria-pressed={kind === k.id}
              onClick={() => chooseKind(k.id)}
              className={`rounded-2xl p-3 text-left transition-all ${kind === k.id ? "bg-gold/20 ring-2 ring-gold" : "bg-black/20 hover:bg-black/35"}`}
            >
              <span className="text-2xl" aria-hidden>
                {k.icon}
              </span>
              <span className="mt-1 block text-sm font-medium text-snow">{k.label}</span>
              <span className="block text-[0.7rem] text-champagne/55">{k.blurb}</span>
            </button>
          ))}
        </div>
        {error && <p role="alert" className="mt-1.5 text-xs text-rose">{error}</p>}
      </fieldset>

      {items.length > 0 && gift && (
        <fieldset>
          <legend className="text-sm font-medium text-snow">Pick one</legend>
          <div className={`mt-2 grid gap-2 ${kind === "emoji" ? "grid-cols-5 sm:grid-cols-9" : "grid-cols-3 sm:grid-cols-6"}`}>
            {items.map((it) => (
              <button
                key={it}
                type="button"
                aria-pressed={gift.item === it}
                aria-label={GIFT_INFO[it].label}
                title={GIFT_INFO[it].label}
                onClick={() => {
                  audio.play("pop");
                  set({ item: it });
                }}
                className={`grid aspect-square place-items-center rounded-2xl transition-all ${gift.item === it ? "scale-105 bg-gold/20 ring-2 ring-gold" : "bg-black/20 hover:bg-black/35"}`}
              >
                <span className={kind === "emoji" ? "text-[3.2px]" : "text-[6px]"}>
                  <GiftVisual item={it} />
                </span>
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-champagne/60">
            <span className="text-gold">{GIFT_INFO[gift.item].label}:</span> {GIFT_INFO[gift.item].line}
          </p>
        </fieldset>
      )}

      {kind === "mystery" && (
        <p className="rounded-2xl bg-black/20 p-4 text-sm text-champagne/75">
          🎲 A cuddly friend is picked at random the moment they open it. It might be a teddy, a penguin, a snowman…
        </p>
      )}

      {gift && (
        <>
          <fieldset>
            <legend className="text-sm font-medium text-snow">Wrapping paper</legend>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
              {BOX_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={gift.box === id}
                  onClick={() => {
                    audio.play("pop");
                    set({ box: id });
                  }}
                  className={`flex flex-col items-center gap-1.5 rounded-2xl px-1 pb-2 pt-3 transition-all ${gift.box === id ? "bg-gold/20 ring-2 ring-gold" : "bg-black/20 hover:bg-black/35"}`}
                >
                  <span className="text-[11px]">
                    <BoxSwatch box={id} template={template} />
                  </span>
                  <span className="text-center text-[0.68rem] leading-tight text-champagne/80">{id === "classic" ? "Match card" : BOXES[id].label}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium text-snow">When it opens</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {EFFECTS.map((e) => (
                <button
                  key={e}
                  type="button"
                  aria-pressed={gift.effect === e}
                  onClick={() => set({ effect: e })}
                  className={`rounded-full px-4 py-2 text-xs transition-all ${gift.effect === e ? "bg-gold text-night" : "bg-black/20 text-champagne hover:bg-black/35"}`}
                >
                  {EFFECT_INFO[e].icon} {EFFECT_INFO[e].label}
                </button>
              ))}
            </div>
          </fieldset>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-black/20 p-4">
            <span>
              <span className="block text-sm font-medium text-snow">🫨 Make the present wriggle</span>
              <span className="block text-xs text-champagne/55">It shakes and rattles before it opens</span>
            </span>
            <input type="checkbox" checked={gift.shake} onChange={(e) => set({ shake: e.target.checked })} className="peer sr-only" />
            <span aria-hidden className="relative h-7 w-12 shrink-0 rounded-full bg-champagne/20 transition-colors peer-checked:bg-gold peer-focus-visible:ring-2 peer-focus-visible:ring-gold after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-snow after:transition-transform peer-checked:after:translate-x-5" />
          </label>

          <Field id="gift-secret" label="💌 Hidden message" hint="(optional, revealed with the gift)" count={gift.secret.length} max={LIMITS.secret}>
            <textarea
              id="gift-secret"
              rows={2}
              value={gift.secret}
              maxLength={LIMITS.secret}
              placeholder="Psst… look under the tree on Christmas morning."
              onChange={(e) => set({ secret: e.target.value })}
              className={`${inputCls()} resize-none font-hand text-lg`}
            />
          </Field>
        </>
      )}
    </div>
  );
}
