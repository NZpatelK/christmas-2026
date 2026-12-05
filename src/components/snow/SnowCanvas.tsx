"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

type Flake = { x: number; y: number; z: number; r: number; vy: number; ph: number; vx: number; spin: number };

/**
 * Global snowfall at three depths. Flakes are pushed away by the cursor and
 * caught by "gusts" created from the cursor's velocity — the whole sky
 * reacts to the visitor.
 */
export default function SnowCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = prefersReducedMotion();
    let w = 0,
      h = 0,
      dpr = 1;
    const flakes: Flake[] = [];
    let raf = 0;
    let last = performance.now();
    let wind = 0;
    const mouse = { x: -999, y: -999, vx: 0, vy: 0, t: 0 };

    const makeSprite = (color: string) => {
      const s = document.createElement("canvas");
      s.width = s.height = 32;
      const c = s.getContext("2d")!;
      const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, color);
      g.addColorStop(0.35, color + "cc");
      g.addColorStop(1, color + "00");
      c.fillStyle = g;
      c.fillRect(0, 0, 32, 32);
      return s;
    };
    const white = makeSprite("#ffffff");

    const baseCount = () => {
      const area = (window.innerWidth * window.innerHeight) / (1440 * 900);
      const n = window.innerWidth < 768 ? 110 : 240;
      return Math.round(Math.min(n * Math.max(area, 0.5), 320) * (reduced ? 0.35 : 1));
    };

    const newFlake = (top = false): Flake => {
      const z = Math.random();
      return {
        x: Math.random() * w,
        y: top ? -10 - Math.random() * 60 : Math.random() * h,
        z,
        r: 0.6 + z * z * 3.4,
        vy: (18 + z * 60) * (reduced ? 0.5 : 1),
        ph: Math.random() * Math.PI * 2,
        vx: 0,
        spin: 0.4 + Math.random(),
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      const target = baseCount();
      while (flakes.length < target) flakes.push(newFlake());
      flakes.length = Math.round(target);
    };

    const onMove = (e: PointerEvent) => {
      const now = performance.now();
      const dt = Math.max(now - mouse.t, 8);
      mouse.vx = ((e.clientX - mouse.x) / dt) * 16;
      mouse.vy = ((e.clientY - mouse.y) / dt) * 16;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.t = now;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // gusts decay back to a gentle breeze
      const targetWind = 8 + Math.sin(now / 4000) * 10;
      wind += (targetWind - wind) * 0.02;
      mouse.vx *= 0.92;
      mouse.vy *= 0.92;
      const sprite = white;

      for (const f of flakes) {
        f.ph += dt * f.spin;
        let fx = Math.sin(f.ph) * (8 + f.z * 14) + wind * (0.4 + f.z);
        if (!reduced) {
          const dx = f.x - mouse.x;
          const dy = f.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          const R = 130 + f.z * 40;
          if (d2 < R * R) {
            const d = Math.sqrt(d2) || 1;
            const force = (1 - d / R) * (220 + f.z * 200);
            f.vx += (dx / d) * force * dt + mouse.vx * 0.6 * (1 - d / R);
            f.y += (dy / d) * force * dt * 0.5 + mouse.vy * 0.2 * (1 - d / R);
          }
        }
        f.vx *= 0.95;
        fx += f.vx;
        f.x += fx * dt;
        f.y += f.vy * dt;
        if (f.y > h + 10 || f.x < -40 || f.x > w + 40) {
          Object.assign(f, newFlake(true));
          if (f.x < -40) f.x = w + 20;
        }
        const size = f.r * 4;
        ctx.globalAlpha = 0.25 + f.z * 0.65;
        ctx.drawImage(sprite, f.x - size / 2, f.y - size / 2, size, size);
      }
      raf = requestAnimationFrame(tick);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[5] h-full w-full" />;
}
