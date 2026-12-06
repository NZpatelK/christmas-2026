"use client";

import { useEffect, useMemo, useRef, useState } from "react";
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

/**
 * A string of fairy lights in even swags across the given width. Built for
 * the real width (no stretching or cropping), so every bulb is always whole.
 */
function garland(w: number) {
  const small = w < 640;
  const n = Math.max(2, Math.round(w / (small ? 210 : 330)));
  const drop = small ? 30 : 44;
  const per = small ? 5 : 7;
  const top = 6;
  const wire: string[] = [];
  const hooks: number[] = [];
  const bulbs: { x: number; y: number; a: number; c: string }[] = [];
  let i = 0;
  for (let k = 0; k < n; k++) {
    const x0 = (k * w) / n;
    const x1 = ((k + 1) * w) / n;
    const cx = (x0 + x1) / 2;
    const cy = top + drop * 2; // a quadratic's lowest point is halfway to its control point
    wire.push(`M${rd(x0)} ${top} Q${rd(cx)} ${cy} ${rd(x1)} ${top}`);
    hooks.push(rd(x0));
    for (let j = 0; j < per; j++) {
      const t = (j + 0.5) / per;
      const u = 1 - t;
      const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
      const y = u * u * top + 2 * u * t * cy + t * t * top;
      const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx);
      const dy = 2 * u * (cy - top) + 2 * t * (top - cy);
      bulbs.push({ x: rd(x), y: rd(y), a: rd(((Math.atan2(dy, dx) * 180) / Math.PI) * 0.5), c: COLORS[i++ % COLORS.length] });
    }
  }
  hooks.push(w);
  return { wire, hooks, bulbs, h: top + drop + 40, small };
}

/** A string of twinkling fairy lights. Give it a position and width; its height follows the swags. */
export function FairyLights({ className = "" }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [w, setW] = useState(1440);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(320, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const g = useMemo(() => garland(w), [w]);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.to("[data-bulb]", {
        opacity: 0.4,
        duration: () => gsap.utils.random(0.5, 1.4),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        stagger: { each: 0.1, from: "random" },
      });
    },
    { scope: ref, dependencies: [w], revertOnUpdate: true },
  );
  const s = g.small ? 0.8 : 1;
  return (
    <svg ref={ref} viewBox={`0 0 ${w} ${g.h}`} style={{ height: g.h }} className={`pointer-events-none ${className}`} aria-hidden>
      <defs>
        {COLORS.map((c, i) => (
          <radialGradient key={c} id={`bulb-glow-${i}`}>
            <stop offset="0" stopColor={c} stopOpacity="0.5" />
            <stop offset="1" stopColor={c} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>
      {g.wire.map((d, i) => (
        <g key={i}>
          <path d={d} fill="none" stroke="#1a120a" strokeWidth="3" opacity="0.6" />
          <path d={d} fill="none" stroke="#7a6136" strokeWidth="1.4" />
        </g>
      ))}
      {g.hooks.map((x, i) => (
        <circle key={i} cx={x} cy="6" r="3" fill="#c99a3d" />
      ))}
      {g.bulbs.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.a}) scale(${s})`}>
          <g data-bulb>
            <circle cy="14" r="20" fill={`url(#bulb-glow-${COLORS.indexOf(b.c)})`} />
            <ellipse cy="14" rx="5" ry="8" fill={b.c} />
            <ellipse cx="-1.5" cy="11" rx="1.4" ry="2.6" fill="#fff" opacity="0.75" />
          </g>
          <rect x="-3" y="-1" width="6" height="7" rx="1.2" fill="#2a2f2a" />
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
      <FairyLights className="absolute inset-x-0 top-0 w-full" />
    </div>
  );
}
