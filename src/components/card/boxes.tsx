import type { CSSProperties } from "react";
import type { BoxId, TemplateId } from "@/lib/cards";
import { TEMPLATES } from "./templates";

/** Wrapping paper for the present: paper colour, pattern and ribbon. All patterns are drawn in CSS/SVG. */
type Box = { label: string; base: string; dark: string; ribbon: string; ribbonDark: string; pattern: (base: string) => CSSProperties };

const svg = (body: string, size: number) => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'>${body}</svg>`)}")`;

const dots = (): CSSProperties => ({
  backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.14) 0.32em, transparent 0.36em), radial-gradient(circle, rgba(255,255,255,0.08) 0.2em, transparent 0.24em)",
  backgroundSize: "2.4em 2.4em, 2.4em 2.4em",
  backgroundPosition: "0 0, 1.2em 1.2em",
});

const FLAKE = svg(
  `<g stroke='white' stroke-opacity='0.55' stroke-width='1.6' stroke-linecap='round'><path d='M16 6v20M7.3 11l17.4 10M7.3 21l17.4-10'/></g><g stroke='white' stroke-opacity='0.35' stroke-width='1.2' stroke-linecap='round'><path d='M44 34v12M38.8 37l10.4 6M38.8 43l10.4-6'/></g>`,
  56,
);
const STAR = svg(`<path d='M14 4l2.6 6.4 6.9.5-5.3 4.4 1.7 6.7L14 18.3 8.1 22l1.7-6.7L4.5 10.9l6.9-.5z' fill='#fff3cf' fill-opacity='0.5'/><circle cx='38' cy='36' r='1.6' fill='white' fill-opacity='0.5'/><circle cx='8' cy='40' r='1' fill='white' fill-opacity='0.4'/>`, 48);
const HEART = svg(`<path d='M14 22c-7-5-9-9-6-12 2-2 5-1 6 1 1-2 4-3 6-1 3 3 1 7-6 12z' fill='white' fill-opacity='0.4'/><path d='M38 44c-4-3-5-5-3.5-7 1.2-1.2 2.8-.6 3.5.6.7-1.2 2.3-1.8 3.5-.6 1.5 2 .5 4-3.5 7z' fill='white' fill-opacity='0.3'/>`, 52);
const TWINE = svg(`<path d='M0 12h48M12 0v48' stroke='#a0784f' stroke-opacity='0.25' stroke-width='1'/><circle cx='34' cy='32' r='5' fill='none' stroke='#b3344f' stroke-opacity='0.35' stroke-width='1.4'/><path d='M34 26v12M28 32h12' stroke='#1f6b4f' stroke-opacity='0.3' stroke-width='1.2'/>`, 48);

export const BOXES: Record<Exclude<BoxId, "classic">, Box> = {
  ruby: { label: "Ruby", base: "#b0213f", dark: "#741127", ribbon: "#f3c96b", ribbonDark: "#b8862e", pattern: dots },
  evergreen: { label: "Evergreen", base: "#14513f", dark: "#0b3328", ribbon: "#d6334f", ribbonDark: "#8f1730", pattern: dots },
  snowy: {
    label: "Snowy",
    base: "#8fc3ea",
    dark: "#5a92bf",
    ribbon: "#ffffff",
    ribbonDark: "#c7d9ea",
    pattern: () => ({ backgroundImage: FLAKE, backgroundSize: "3.5em 3.5em" }),
  },
  candy: {
    label: "Candy cane",
    base: "#f8f3ec",
    dark: "#d8cfc2",
    ribbon: "#1f8a65",
    ribbonDark: "#0f5a40",
    pattern: () => ({ backgroundImage: "repeating-linear-gradient(135deg, #d6334f 0 0.9em, transparent 0.9em 1.8em)" }),
  },
  golden: {
    label: "Golden",
    base: "#c99a3d",
    dark: "#8a6420",
    ribbon: "#9c1b35",
    ribbonDark: "#5f0f20",
    pattern: () => ({ backgroundImage: `${STAR}, linear-gradient(120deg, rgba(255,243,207,0.35), transparent 40%, rgba(255,243,207,0.25) 70%, transparent)`, backgroundSize: "3em 3em, 100% 100%" }),
  },
  midnight: {
    label: "Starry night",
    base: "#1b2a5a",
    dark: "#0f1838",
    ribbon: "#e9edf5",
    ribbonDark: "#9aa6bd",
    pattern: () => ({ backgroundImage: STAR, backgroundSize: "3em 3em" }),
  },
  blush: {
    label: "Sweetheart",
    base: "#e889a4",
    dark: "#b85674",
    ribbon: "#ffffff",
    ribbonDark: "#e6cfd6",
    pattern: () => ({ backgroundImage: HEART, backgroundSize: "3.25em 3.25em" }),
  },
  kraft: {
    label: "Kraft & twine",
    base: "#c69c6d",
    dark: "#94704a",
    ribbon: "#b3344f",
    ribbonDark: "#7a1f33",
    pattern: () => ({ backgroundImage: TWINE, backgroundSize: "3em 3em" }),
  },
};

/** Resolve a box choice to colours + paper style. "classic" uses the card design's own colours. */
export function boxStyle(box: BoxId, template: TemplateId) {
  if (box === "classic") {
    const t = TEMPLATES[template].box;
    return { ...t, label: "Matches the card", paper: { backgroundColor: t.base, ...dots() } as CSSProperties };
  }
  const b = BOXES[box];
  return { ...b, paper: { backgroundColor: b.base, ...b.pattern(b.base) } as CSSProperties };
}

export const ribbonGradient = (r: { ribbon: string; ribbonDark: string }, dir = 90) =>
  `linear-gradient(${dir}deg, ${r.ribbonDark}, ${r.ribbon} 35%, #fff7 50%, ${r.ribbon} 65%, ${r.ribbonDark})`;

/** A little wrapped box, for choosing paper. Sized by font-size (4em square). */
export function BoxSwatch({ box, template }: { box: BoxId; template: TemplateId }) {
  const b = boxStyle(box, template);
  return (
    <span aria-hidden className="relative block h-[4em] w-[4em]">
      <span className="absolute inset-x-[0.2em] bottom-0 top-[1.1em] overflow-hidden rounded-b-[0.3em] shadow-[inset_-0.4em_0_0.6em_rgba(0,0,0,0.25)]" style={b.paper}>
        <span className="absolute inset-y-0 left-1/2 w-[0.6em] -translate-x-1/2" style={{ background: ribbonGradient(b) }} />
      </span>
      <span className="absolute inset-x-0 top-[0.75em] h-[0.75em] overflow-hidden rounded-[0.2em] shadow-[0_0.15em_0.2em_rgba(0,0,0,0.3)]" style={b.paper}>
        <span className="absolute inset-y-0 left-1/2 w-[0.6em] -translate-x-1/2" style={{ background: ribbonGradient(b) }} />
      </span>
      <svg viewBox="0 0 40 20" className="absolute left-1/2 top-0 h-[1em] w-[2em] -translate-x-1/2">
        <path d="M20 17 C 10 4 1 7 3 14 C 5 19 15 19 20 17Z M20 17 C 30 4 39 7 37 14 C 35 19 25 19 20 17Z" fill={b.ribbon} stroke={b.ribbonDark} strokeWidth="1" />
        <circle cx="20" cy="17" r="3" fill={b.ribbonDark} />
      </svg>
    </span>
  );
}
