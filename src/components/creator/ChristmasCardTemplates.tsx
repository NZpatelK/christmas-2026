"use client";

import { Check } from "lucide-react";
import { TEMPLATE_IDS, type TemplateId } from "@/lib/cards";
import { TEMPLATES } from "@/components/card/templates";
import CardCover from "@/components/card/CardCover";

/** Step 1: the ten card designs, as a grid of little covers. */
export default function ChristmasCardTemplates({ value, onChange }: { value: TemplateId; onChange: (t: TemplateId) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">Choose a card design</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {TEMPLATE_IDS.map((id) => {
          const t = TEMPLATES[id];
          const on = id === value;
          return (
            <label key={id} className="group cursor-pointer">
              <input type="radio" name="template" value={id} checked={on} onChange={() => onChange(id)} className="peer sr-only" />
              <div
                className={`relative aspect-[360/500] overflow-hidden rounded-xl shadow-[0_14px_30px_-16px_rgba(0,0,0,0.8)] ring-2 transition-all duration-300 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-[#0b2e24] group-hover:-translate-y-1 ${on ? "-translate-y-1 ring-gold" : "ring-transparent"}`}
              >
                <CardCover template={id} />
                {on && (
                  <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-gold text-night shadow-lg">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </div>
              <p className={`mt-2 text-sm font-medium ${on ? "text-gold" : "text-snow"}`}>{t.label}</p>
              <p className="text-xs leading-snug text-champagne/55">{t.blurb}</p>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
