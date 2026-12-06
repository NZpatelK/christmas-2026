"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { audio } from "@/lib/audio";
import { rd } from "@/lib/random";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { star5 } from "@/components/card/art";

/* ───────────────────────── the tree ───────────────────────── */

const TIERS = [
  { top: 78, bot: 196, w: 74 },
  { top: 140, bot: 284, w: 112 },
  { top: 214, bot: 380, w: 150 },
  { top: 302, bot: 480, w: 186 },
];

const scallop = (y: number, w: number, n: number) => {
  let d = "";
  const step = (w * 2) / n;
  for (let i = 0; i < n; i++) {
    const x0 = 200 - w + i * step;
    d += ` Q${rd(x0 + step / 2)} ${y + 16} ${rd(x0 + step)} ${y}`;
  }
  return d;
};

const tierPath = ({ top, bot, w }: (typeof TIERS)[number]) => `M200 ${top} L${200 - w} ${bot}${scallop(bot, w, 7)} Z`;

type Light = { x: number; y: number; c: string };
type Bauble = { x: number; y: number; c: string; s: number };

/**
 * Each tier gets its own garland and baubles, placed in the band of the tier
 * that stays visible below the tier above it, and kept inside the tier's
 * silhouette, so nothing pokes out past the branches or the snowy hem.
 */
const TREE = TIERS.map(({ top, bot, w }, t) => {
  const half = (y: number) => ((y - top) / (bot - top)) * w;
  const y0 = t === 0 ? top + 46 : TIERS[t - 1].bot + 8; // first visible row
  const y1 = bot - 12; // just above the hem
  const h = y1 - y0;

  // a garland draped from the left edge down to the right edge
  const ya = y0 + h * 0.12;
  const yb = y0 + h * 0.42;
  const xa = 200 - half(ya) * 0.9;
  const xb = 200 + half(yb) * 0.9;
  const cx = 200;
  const cy = y0 + h * 0.55;
  const garland = `M${rd(xa)} ${rd(ya)} Q${cx} ${rd(cy)} ${rd(xb)} ${rd(yb)}`;
  const lights: Light[] = [];
  const n = 5 + t * 2;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const v = 1 - u;
    lights.push({
      x: rd(v * v * xa + 2 * v * u * cx + u * u * xb),
      y: rd(v * v * ya + 2 * v * u * cy + u * u * yb),
      c: ["#ffd77a", "#ff6f86", "#9fd3ff", "#7fe3bd", "#ffffff"][(i + t) % 5],
    });
  }

  // a neat row of baubles hanging just above the hem
  const baubles: Bauble[] = [];
  const count = 2 + t;
  const s = 7 + t * 0.8;
  const yr = y1 - s - 4;
  const span = half(yr) - s - 10;
  const colors = ["#d6334f", "#f3c96b", "#9fd3ff", "#ffffff"];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    baubles.push({ x: rd(200 - span + u * span * 2), y: rd(yr - (i % 2) * 6), c: colors[(i + t * 2) % colors.length], s: rd(s) });
  }
  return { garland, lights, baubles };
});

export function ChristmasTree({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.to("[data-light]", { opacity: 0.35, duration: () => gsap.utils.random(0.5, 1.3), repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.05, from: "random" } });
      gsap.to("[data-rays]", { rotation: 360, duration: 40, repeat: -1, ease: "none", svgOrigin: "200 62" });
      gsap.to("[data-star-glow]", { scale: 1.2, opacity: 0.5, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", svgOrigin: "200 62" });
    },
    { scope: ref },
  );
  return (
    <svg ref={ref} viewBox="0 0 400 560" className={className} aria-hidden>
      <defs>
        <linearGradient id="tree-g" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#2a8f62" />
          <stop offset="0.55" stopColor="#1b6b4b" />
          <stop offset="1" stopColor="#0f4a34" />
        </linearGradient>
        <radialGradient id="tree-glow">
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.3" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="tree-bauble" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tree-star" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#fff3cf" />
          <stop offset="0.5" stopColor="#f3c96b" />
          <stop offset="1" stopColor="#c99a3d" />
        </linearGradient>
        <radialGradient id="tree-shadow">
          <stop offset="0" stopColor="#3d5e6e" stopOpacity="0.45" />
          <stop offset="0.7" stopColor="#3d5e6e" stopOpacity="0.15" />
          <stop offset="1" stopColor="#3d5e6e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="tree-trunk" x1="0" x2="1">
          <stop offset="0" stopColor="#7a4e2d" />
          <stop offset="1" stopColor="#4a2e19" />
        </linearGradient>
        {TIERS.map((t, i) => (
          <clipPath key={i} id={`tree-tier-${i}`}>
            <path d={tierPath(t)} />
          </clipPath>
        ))}
      </defs>
      <ellipse cx="200" cy="300" rx="200" ry="250" fill="url(#tree-glow)" />
      <ellipse cx="200" cy="530" rx="185" ry="18" fill="url(#tree-shadow)" />
      <rect x="185" y="470" width="30" height="58" rx="3" fill="url(#tree-trunk)" />

      {/* tiers from the bottom up, each with its own decorations, so every tier neatly covers the one below */}
      {TIERS.map((t, i) => ({ t, i }))
        .reverse()
        .map(({ t, i }) => (
          <g key={i}>
            <path d={tierPath(t)} fill="url(#tree-g)" />
            <g clipPath={`url(#tree-tier-${i})`}>
              <path d={TREE[i].garland} fill="none" stroke="#f3c96b" strokeWidth="1.6" opacity="0.75" />
              {TREE[i].lights.map((l, j) => (
                <g key={j} data-light>
                  <circle cx={l.x} cy={l.y} r="6" fill={l.c} opacity="0.3" />
                  <circle cx={l.x} cy={l.y} r="2.6" fill={l.c} />
                </g>
              ))}
              {TREE[i].baubles.map((b, j) => (
                <g key={j}>
                  <line x1={b.x} y1={b.y - b.s - 6} x2={b.x} y2={b.y - b.s} stroke="#f3c96b" strokeWidth="1" opacity="0.7" />
                  <circle cx={b.x} cy={b.y} r={b.s} fill={b.c} />
                  <circle cx={b.x} cy={b.y} r={b.s} fill="url(#tree-bauble)" />
                </g>
              ))}
            </g>
            <path d={`M${200 - t.w} ${t.bot}${scallop(t.bot, t.w, 7)}`} fill="none" stroke="#f2f6ff" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          </g>
        ))}

      {/* presents, either side of the trunk */}
      <g>
        <rect x="92" y="478" width="66" height="52" rx="4" fill="#d6334f" />
        <rect x="120" y="478" width="10" height="52" fill="#f3c96b" />
        <path d="M125 478 C 108 460 98 470 112 478 M125 478 C 142 460 152 470 138 478" stroke="#f3c96b" strokeWidth="4" fill="none" />
        <rect x="146" y="502" width="36" height="28" rx="3" fill="#9fd3ff" />
        <rect x="160" y="502" width="8" height="28" fill="#d6334f" />
        <rect x="226" y="490" width="78" height="40" rx="4" fill="#f4e6c8" />
        <rect x="260" y="490" width="10" height="40" fill="#1f8a65" />
        <rect x="226" y="504" width="78" height="9" fill="#1f8a65" />
        <rect x="292" y="508" width="34" height="22" rx="3" fill="#f3c96b" />
        <rect x="305" y="508" width="8" height="22" fill="#b3344f" />
      </g>

      {/* star */}
      <g data-rays opacity="0.35">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="200" y1="62" x2={rd(200 + Math.cos((i * Math.PI) / 6) * 44)} y2={rd(62 + Math.sin((i * Math.PI) / 6) * 44)} stroke="#ffe6a3" strokeWidth={i % 2 ? 1 : 1.8} strokeLinecap="round" />
        ))}
      </g>
      <circle data-star-glow cx="200" cy="62" r="22" fill="#ffd77a" opacity="0.3" />
      <path d={star5(200, 62, 24)} fill="url(#tree-star)" stroke="#fff3cf" strokeWidth="1" />
    </svg>
  );
}

/* ───────────────────────── hanging baubles ───────────────────────── */

const HANGING = [
  // on wide screens the left pair hangs in the gap between the words and the tree
  { left: "9%", mdLeft: "51%", len: 96, c: ["#ff8a9b", "#d6334f", "#7a1126"], s: 46, note: 81, hideSm: false },
  { left: "15%", mdLeft: "57%", len: 150, c: ["#fff3cf", "#f3c96b", "#8a5a17"], s: 34, note: 86, hideSm: true },
  { left: "86%", mdLeft: "86%", len: 150, c: ["#c9ecff", "#7cb8e6", "#2b5f8a"], s: 40, note: 83, hideSm: false },
  { left: "95%", mdLeft: "95%", len: 200, c: ["#a8f0cf", "#1f8a65", "#0d3b30"], s: 30, note: 88, hideSm: true },
];

/** Baubles hanging from the top of the hero. Tap one and it swings and chimes. */
export function HangingBaubles() {
  const ref = useRef<HTMLDivElement>(null);
  const { contextSafe } = useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>("[data-hang]").forEach((el, i) => {
        gsap.fromTo(el, { rotation: -3 - i }, { rotation: 3 + i, duration: 2.4 + i * 0.4, repeat: -1, yoyo: true, ease: "sine.inOut" });
      });
    },
    { scope: ref },
  );
  const ring = contextSafe((el: HTMLElement, note: number) => {
    audio.play("chime", { note });
    gsap.fromTo(el, { rotation: 22 }, { rotation: 0, duration: 2.4, ease: "elastic.out(1.2, 0.15)", overwrite: true });
  });
  return (
    <div ref={ref} className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-0">
      {HANGING.map((b, i) => (
        <div key={i} data-hang className={`absolute top-0 left-[var(--l)] origin-top md:left-[var(--lmd)] ${b.hideSm ? "hidden md:block" : ""}`} style={{ "--l": b.left, "--lmd": b.mdLeft, width: b.s, marginLeft: -b.s / 2 } as CSSProperties}>
          {/* string, cap and ball all share one centre line, so the swing pivots on the string */}
          <div className="mx-auto h-[calc(var(--len)*0.68)] w-px bg-gradient-to-b from-gold/10 to-gold/70 md:h-[var(--len)]" style={{ "--len": `${b.len}px` } as CSSProperties} />
          <button
            type="button"
            aria-label="Jingle the bauble"
            onClick={(e) => ring(e.currentTarget.parentElement as HTMLElement, b.note)}
            className="pointer-events-auto relative -mt-px block w-full cursor-pointer"
          >
            <span className="mx-auto block h-2 w-3 rounded-sm bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
            <span className="block aspect-square w-full rounded-full shadow-[0_10px_30px_-6px_rgba(0,0,0,0.6)]" style={{ background: `radial-gradient(circle at 35% 30%, ${b.c[0]}, ${b.c[1]} 50%, ${b.c[2]})` }} />
          </button>
        </div>
      ))}
    </div>
  );
}
