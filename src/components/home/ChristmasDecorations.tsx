"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { audio } from "@/lib/audio";
import { mulberry32, pick, range, rd } from "@/lib/random";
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

const TREE = (() => {
  const r = mulberry32(2026);
  const lights: { x: number; y: number; c: string }[] = [];
  const garlands: string[] = [];
  const baubles: { x: number; y: number; c: string; s: number }[] = [];
  TIERS.forEach(({ top, bot, w }, t) => {
    // a sagging garland across each tier, studded with bulbs
    const y0 = top + (bot - top) * 0.45;
    // keep both ends just inside the tier's sloped edges
    const x0 = 200 - w * 0.45 * 0.85;
    const x1 = 200 + w * 0.85 * 0.88;
    const y1 = bot - 18;
    const cx = 200;
    const cy = bot + 8;
    garlands.push(`M${rd(x0)} ${rd(y0)} Q${cx} ${cy} ${rd(x1)} ${rd(y1)}`);
    const n = 6 + t * 2;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const v = 1 - u;
      lights.push({
        x: rd(v * v * x0 + 2 * v * u * cx + u * u * x1),
        y: rd(v * v * y0 + 2 * v * u * cy + u * u * y1),
        c: ["#ffd77a", "#ff6f86", "#9fd3ff", "#7fe3bd", "#ffffff"][i % 5],
      });
    }
    for (let i = 0; i < 3 + t; i++) {
      // stay clear of the tip, the snowy hem and the sloped edges
      const y = range(r, top + (bot - top) * 0.38, bot - 30);
      const half = ((y - top) / (bot - top)) * w * 0.62;
      baubles.push({ x: rd(200 + range(r, -half, half)), y: rd(y), c: pick(r, ["#d6334f", "#f3c96b", "#9fd3ff", "#ffffff"]), s: rd(range(r, 7, 11)) });
    }
  });
  return { lights, garlands, baubles };
})();

export function ChristmasTree({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.to("[data-light]", { opacity: 0.25, duration: () => gsap.utils.random(0.4, 1.2), repeat: -1, yoyo: true, ease: "sine.inOut", stagger: { each: 0.05, from: "random" } });
      gsap.to("[data-rays]", { rotation: 360, duration: 40, repeat: -1, ease: "none", svgOrigin: "200 62" });
      gsap.to("[data-star-glow]", { scale: 1.25, opacity: 0.55, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", svgOrigin: "200 62" });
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
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.4" />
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
      </defs>
      <ellipse cx="200" cy="300" rx="210" ry="260" fill="url(#tree-glow)" />
      <ellipse cx="200" cy="530" rx="190" ry="20" fill="#000" opacity="0.25" />
      <rect x="184" y="470" width="32" height="44" rx="4" fill="#5e3b22" />
      {[...TIERS].reverse().map((t, i) => (
        <g key={i}>
          <path d={`M200 ${t.top} L${200 - t.w} ${t.bot}${scallop(t.bot, t.w, 7)} Z`} fill="url(#tree-g)" />
          <path d={`M${200 - t.w} ${t.bot}${scallop(t.bot, t.w, 7)}`} fill="none" stroke="#f2f6ff" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
        </g>
      ))}
      {TREE.garlands.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="#f3c96b" strokeWidth="1.6" opacity="0.7" />
      ))}
      {TREE.baubles.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r={b.s} fill={b.c} />
          <circle cx={b.x} cy={b.y} r={b.s} fill="url(#tree-bauble)" />
        </g>
      ))}
      {TREE.lights.map((l, i) => (
        <g key={i} data-light>
          <circle cx={l.x} cy={l.y} r="7" fill={l.c} opacity="0.3" />
          <circle cx={l.x} cy={l.y} r="2.8" fill={l.c} />
        </g>
      ))}
      {/* presents */}
      <g>
        <rect x="92" y="478" width="70" height="52" rx="4" fill="#d6334f" />
        <rect x="122" y="478" width="10" height="52" fill="#f3c96b" />
        <path d="M127 478 C 110 460 100 470 114 478 M127 478 C 144 460 154 470 140 478" stroke="#f3c96b" strokeWidth="4" fill="none" />
        <rect x="236" y="490" width="80" height="40" rx="4" fill="#f4e6c8" />
        <rect x="270" y="490" width="10" height="40" fill="#1f8a65" />
        <rect x="236" y="504" width="80" height="9" fill="#1f8a65" />
        <rect x="166" y="500" width="54" height="30" rx="4" fill="#9fd3ff" />
        <rect x="188" y="500" width="9" height="30" fill="#d6334f" />
      </g>
      {/* star */}
      <g data-rays opacity="0.5">
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1="200" y1="62" x2={rd(200 + Math.cos((i * Math.PI) / 6) * 62)} y2={rd(62 + Math.sin((i * Math.PI) / 6) * 62)} stroke="#ffe6a3" strokeWidth={i % 2 ? 1 : 2} strokeLinecap="round" />
        ))}
      </g>
      <circle data-star-glow cx="200" cy="62" r="34" fill="#ffd77a" opacity="0.35" />
      <path d={star5(200, 62, 26)} fill="url(#tree-star)" stroke="#fff3cf" strokeWidth="1" />
    </svg>
  );
}

/* ───────────────────────── hanging baubles ───────────────────────── */

const HANGING = [
  { left: "9%", len: 96, c: ["#ff8a9b", "#d6334f", "#7a1126"], s: 46, note: 81, hideSm: false },
  { left: "15%", len: 150, c: ["#fff3cf", "#f3c96b", "#8a5a17"], s: 34, note: 86, hideSm: true },
  { left: "86%", len: 150, c: ["#c9ecff", "#7cb8e6", "#2b5f8a"], s: 40, note: 83, hideSm: false },
  { left: "95%", len: 200, c: ["#a8f0cf", "#1f8a65", "#0d3b30"], s: 30, note: 88, hideSm: true },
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
        <div key={i} data-hang className={`absolute top-0 origin-top ${b.hideSm ? "hidden md:block" : ""}`} style={{ left: b.left, width: b.s, marginLeft: -b.s / 2 }}>
          {/* string, cap and ball all share one centre line, so the swing pivots on the string */}
          <div className="mx-auto w-px bg-gradient-to-b from-gold/10 to-gold/70" style={{ height: b.len }} />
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
