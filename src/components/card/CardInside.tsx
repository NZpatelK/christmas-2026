import type { TemplateId } from "@/lib/cards";
import { TEMPLATES } from "./templates";
import { Holly, sparkle } from "./art";

/**
 * The inside of the card. The left page is the back of the cover; the right
 * page is cream paper with the handwritten note. All sizes are in `em`, so
 * the same markup works as a thumbnail or full screen.
 */

export function InsideLeft({ template }: { template: TemplateId }) {
  const d = TEMPLATES[template].inside;
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: d.bg, color: d.ink }}>
      <svg viewBox="0 0 360 500" className="absolute inset-0 h-full w-full" aria-hidden>
        <defs>
          <pattern id={`il-${template}`} width="30" height="30" patternUnits="userSpaceOnUse">
            <path d={sparkle(15, 15, 3.4)} fill={d.accent} opacity="0.14" />
          </pattern>
          <linearGradient id={`ils-${template}`} x1="1" x2="0" y1="0" y2="0">
            <stop offset="0" stopColor="#000" stopOpacity="0.35" />
            <stop offset="0.12" stopColor="#000" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="360" height="500" fill={`url(#il-${template})`} />
        <rect x="18" y="18" width="324" height="464" fill="none" stroke={d.accent} strokeWidth="0.8" opacity="0.5" />
        <rect width="360" height="500" fill={`url(#ils-${template})`} />
      </svg>
      <div className="relative flex h-full flex-col items-center justify-center px-[2.4em] text-center">
        <svg viewBox="-40 -30 80 56" className="h-[3.6em] w-[5em]" aria-hidden>
          <Holly x={0} y={0} s={1.2} leaf="#2a9467" berry="#d42a49" />
        </svg>
        <p className="mt-[1.2em] font-display text-[2.1em] italic leading-[1.05]">
          {d.quote[0]}
          <br />
          {d.quote[1]}
          <br />
          <span style={{ color: d.accent }}>{d.quote[2]}</span>
        </p>
        <p className="mt-[1.6em] font-mono text-[0.55em] tracking-[0.4em]" style={{ color: d.accent }}>
          CHRISTMAS · 2026
        </p>
      </div>
    </div>
  );
}

/** Long notes get a smaller hand so they always fit on the page. */
const fit = (len: number, title: boolean) => (len <= 140 ? 1.6 : len <= 230 ? 1.4 : len <= 340 ? 1.22 : 1.06) * (title ? 0.94 : 1);

/** Where emoji decorations sit around the page, like stickers. */
// Stickers sit on the page's gold border (inset 0.9em), corners first, so they
// never cover the title, the message or the signature, however long those get.
const SPOTS = [
  { left: "0.3em", top: "0.25em", r: -14 },
  { right: "0.3em", top: "0.25em", r: 12 },
  { left: "0.3em", bottom: "0.25em", r: 10 },
  { right: "0.3em", bottom: "0.25em", r: -8 },
  { left: "5em", top: "0.25em", r: 8 },
  { right: "5em", top: "0.25em", r: -10 },
];

export function InsideRight({ to, from, msg, title = "", emojis = [] }: { to: string; from: string; msg: string; title?: string; emojis?: string[] }) {
  return (
    <div className="absolute inset-0 overflow-hidden text-[#2b2320]" style={{ background: "radial-gradient(120% 90% at 55% 35%, #fffaf0 0%, #f7eedb 60%, #ecdfc2 100%)" }}>
      {/* the fold's shadow and a fine deckled border */}
      <div aria-hidden className="absolute inset-0" style={{ background: "linear-gradient(90deg, rgba(60,40,20,0.18), transparent 9%)" }} />
      <div aria-hidden className="absolute inset-[0.9em] rounded-[0.2em] border border-[#d9c49a]/70" />
      {emojis.slice(0, 6).map((e, i) => {
        const { r, ...pos } = SPOTS[i];
        return (
          <span key={`${e}${i}`} data-sticker aria-hidden className="absolute text-[1.3em] leading-none drop-shadow-[0_0.08em_0.1em_rgba(0,0,0,0.2)]" style={{ ...pos, transform: `rotate(${r}deg)` }}>
            {e}
          </span>
        );
      })}
      <div className="relative flex h-full flex-col px-[2.1em] pb-[1.9em] pt-[1.6em]">
        <svg viewBox="-40 -24 80 44" className="mx-auto h-[2.2em] w-[4em] shrink-0" aria-hidden>
          <Holly x={0} y={0} s={0.9} leaf="#1f6b4f" berry="#c8243f" />
        </svg>
        {title.trim() && (
          <p data-title className="text-center font-display text-[1.35em] italic leading-tight text-[#1f6b4f]">
            {title.trim()}
          </p>
        )}
        <p data-dear className="mt-[0.2em] font-script text-[2.4em] leading-[1.1] text-[#b3344f]">
          Dear {to.trim() || "you"},
        </p>
        <p data-msg className="mt-[0.3em] whitespace-pre-line break-words font-hand leading-[1.28]" style={{ fontSize: `${fit(msg.length, !!title.trim())}em` }}>
          {msg}
        </p>
        <div data-sign className="mt-auto pt-[0.5em] text-right">
          <p className="font-hand text-[1.25em] leading-none">{from.trim() ? "With love," : "With love & twinkly lights"}</p>
          {from.trim() && <p className="font-script text-[2.3em] leading-[1.15] text-[#134a3a]">{from.trim()}</p>}
        </div>
      </div>
    </div>
  );
}
