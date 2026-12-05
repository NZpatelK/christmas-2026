"use client";

import { Sparkles } from "lucide-react";
import { DECORATIONS, LIMITS, type CardInput, type Errors } from "@/lib/cards";
import { rndPick } from "@/lib/random";
import { audio } from "@/lib/audio";
import { TEMPLATES as NOTES, VIBES } from "@/components/card/messages";
import Field, { inputCls } from "./Field";

type Props = { card: CardInput; errors: Errors<CardInput>; set: (patch: Partial<CardInput>) => void };

/** Step 2: names, an optional title, the message (with ready-made ideas) and a few stickers. */
export default function CardPersonalisation({ card, errors, set }: Props) {
  const aria = (k: keyof CardInput) => ({ "aria-invalid": !!errors[k] || undefined, "aria-describedby": errors[k] ? `card-${k}-error` : undefined });

  const inspire = (vibe: (typeof VIBES)[number]) => {
    const name = card.to.trim() || "you";
    const options = NOTES[vibe].map((t) => t.replaceAll("{to}", name)).filter((t) => t !== card.message);
    set({ message: rndPick(options) });
    audio.play("sparkle");
  };

  const toggle = (e: string) => {
    const has = card.emojis.includes(e);
    if (!has && card.emojis.length >= LIMITS.emojis) return;
    audio.play("pop");
    set({ emojis: has ? card.emojis.filter((x) => x !== e) : [...card.emojis, e] });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="card-to" label="To" error={errors.to} count={card.to.length} max={LIMITS.name}>
          <input id="card-to" value={card.to} maxLength={LIMITS.name} autoComplete="off" placeholder="Their name" onChange={(e) => set({ to: e.target.value })} className={inputCls(!!errors.to)} {...aria("to")} />
        </Field>
        <Field id="card-from" label="From" error={errors.from} count={card.from.length} max={LIMITS.name}>
          <input id="card-from" value={card.from} maxLength={LIMITS.name} autoComplete="given-name" placeholder="Your name" onChange={(e) => set({ from: e.target.value })} className={inputCls(!!errors.from)} {...aria("from")} />
        </Field>
      </div>
      <Field id="card-title" label="Title" hint="(optional)" count={card.title.length} max={LIMITS.title}>
        <input id="card-title" value={card.title} maxLength={LIMITS.title} placeholder="e.g. Merry Christmas, my love" onChange={(e) => set({ title: e.target.value })} className={inputCls()} />
      </Field>
      <Field id="card-message" label="Your message" error={errors.message} count={card.message.length} max={LIMITS.message}>
        <textarea
          id="card-message"
          value={card.message}
          maxLength={LIMITS.message}
          rows={5}
          placeholder="Write something from the heart…"
          onChange={(e) => set({ message: e.target.value })}
          className={`${inputCls(!!errors.message)} resize-y font-hand text-xl leading-snug`}
          {...aria("message")}
        />
      </Field>
      <div>
        <p className="flex items-center gap-1.5 text-xs text-champagne/60">
          <Sparkles size={13} className="text-gold" /> Stuck? Inspire me:
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {VIBES.map((v) => (
            <button key={v} type="button" onClick={() => inspire(v)} className="rounded-full border border-champagne/20 px-3.5 py-1.5 text-xs text-champagne transition-colors hover:border-gold hover:text-gold">
              {v}
            </button>
          ))}
        </div>
      </div>
      <fieldset>
        <legend className="text-sm font-medium text-snow">
          Decorations <span className="font-normal text-champagne/50">(up to {LIMITS.emojis})</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {DECORATIONS.map((e) => {
            const on = card.emojis.includes(e);
            const full = !on && card.emojis.length >= LIMITS.emojis;
            return (
              <button
                key={e}
                type="button"
                aria-pressed={on}
                aria-label={`Decoration ${e}`}
                disabled={full}
                onClick={() => toggle(e)}
                className={`grid h-11 w-11 place-items-center rounded-xl text-2xl transition-all ${on ? "scale-105 bg-gold/25 ring-2 ring-gold" : "bg-black/20 hover:bg-black/35"} disabled:opacity-30`}
              >
                {e}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}
