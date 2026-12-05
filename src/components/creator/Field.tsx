import type { ReactNode } from "react";

/** A labelled form field with a counter and an error line, wired up for screen readers. */
export default function Field({ id, label, hint, error, count, max, children }: { id: string; label: string; hint?: string; error?: string; count?: number; max?: number; children: ReactNode }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-snow">
          {label} {hint && <span className="font-normal text-champagne/50">{hint}</span>}
        </label>
        {max !== undefined && (
          <span className={`font-mono text-[0.65rem] ${count !== undefined && count > max * 0.9 ? "text-rose" : "text-champagne/40"}`} aria-hidden>
            {count}/{max}
          </span>
        )}
      </div>
      <div className="mt-1.5">{children}</div>
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-rose">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputCls = (bad?: boolean) =>
  `w-full rounded-xl border bg-black/25 px-4 py-3 text-snow placeholder:text-champagne/35 outline-none transition-colors focus:border-gold focus:bg-black/35 ${bad ? "border-rose/80" : "border-champagne/20"}`;
