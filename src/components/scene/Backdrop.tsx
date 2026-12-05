"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { mulberry32, pick, range, rd } from "@/lib/random";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

const COLORS = ["#ffcf7a", "#ff7a93", "#7fe3bd", "#9fd3ff", "#ffb35c"];

const BOKEH = (() => {
  const r = mulberry32(3);
  return Array.from({ length: 20 }, () => ({
    x: rd(range(r, -5, 100)),
    y: rd(range(r, 5, 100)),
    s: Math.round(range(r, 40, 200)),
    c: pick(r, COLORS),
    o: rd(range(r, 0.1, 0.32)),
  }));
})();

/** A drooping string of fairy lights: two quadratic swags across the top. */
const GARLAND = (() => {
  const segs = [
    [-40, 18, 360, 150, 720, 26],
    [720, 26, 1080, 150, 1480, 18],
  ];
  const bulbs: { x: number; y: number; a: number; c: string }[] = [];
  let i = 0;
  for (const [x0, y0, cx, cy, x1, y1] of segs) {
    for (let k = 0; k < 15; k++) {
      const t = (k + 0.5) / 15;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
      const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy);
      bulbs.push({ x: rd(x), y: rd(y), a: rd(((Math.atan2(dy, dx) * 180) / Math.PI) * 0.4), c: COLORS[i++ % COLORS.length] });
    }
  }
  return bulbs;
})();

/** A drooping string of twinkling fairy lights. */
export function FairyLights({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.to("[data-bulb]", {
        opacity: 0.35,
        duration: () => gsap.utils.random(0.5, 1.4),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.12, from: "random" },
      });
    },
    { scope: ref },
  );
  return (
    <svg ref={ref} viewBox="0 0 1440 180" preserveAspectRatio="xMidYMin slice" className={className} aria-hidden>
      <defs>
        {COLORS.map((c, i) => (
          <radialGradient key={c} id={`bulb-glow-${i}`}>
            <stop offset="0" stopColor={c} stopOpacity="0.55" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      <path d="M-40 18 Q360 150 720 26 Q1080 150 1480 18" fill="none" stroke="#0b130f" strokeWidth="2.5" />
      {GARLAND.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a})`}>
          <g data-bulb>
            <circle cy="13" r="24" fill={`url(#bulb-glow-${COLORS.indexOf(b.c)})`} />
            <ellipse cy="13" rx="5.5" ry="9" fill={b.c} />
            <ellipse cx="-1.6" cy="9.5" rx="1.6" ry="3" fill="#fff" opacity="0.7" />
          </g>
          <rect x="-3" y="-1" width="6" height="6" rx="1" fill="#1c2420" />
        </g>
      ))}
    </svg>
  );
}

/** The room: a warm night, soft out-of-focus lights and fairy lights overhead. */
export default function Backdrop() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>("[data-bokeh]").forEach((el) => {
        gsap.to(el, {
          x: () => gsap.utils.random(-60, 60),
          y: () => gsap.utils.random(-40, 40),
          opacity: () => gsap.utils.random(0.4, 1),
          duration: () => gsap.utils.random(6, 12),
          repeat: -1,
          yoyo: true,
          repeatRefresh: true,
          ease: "sine.inOut",
        });
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(120%_85%_at_50%_105%,#5a1f2c_0%,#173a2e_38%,#0a2219_70%,#04130d_100%)]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(60%_60%_at_50%_100%,rgba(255,190,110,0.18),transparent)]" />
      {BOKEH.map((b, i) => (
        <div
          key={i}
          data-bokeh
          className="absolute rounded-full"
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            width: b.s,
            height: b.s,
            opacity: b.o,
            background: `radial-gradient(circle, ${b.c} 0%, ${b.c}88 40%, transparent 70%)`,
            filter: `blur(${Math.round(b.s / 9)}px)`,
          }}
        />
      ))}
      <FairyLights className="absolute inset-x-0 top-0 h-[78px] w-full md:h-[118px]" />
    </div>
  );
}
