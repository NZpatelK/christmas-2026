"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { bus } from "@/lib/bus";

/** Little starlit notifications — built imperatively so they never re-render the app. */
export default function Toasts() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return bus.on("toast", ({ title, body }) => {
      const host = root.current;
      if (!host) return;
      const el = document.createElement("div");
      el.className =
        "frost pointer-events-auto flex items-start gap-3 rounded-2xl px-4 py-3 shadow-[0_20px_60px_-20px_rgba(243,201,107,0.5)]";
      el.setAttribute("role", "status");
      const star = document.createElement("span");
      star.className = "mt-0.5 text-gold";
      star.textContent = "✦";
      const txt = document.createElement("div");
      const t = document.createElement("p");
      t.className = "font-display text-lg italic leading-tight text-snow";
      t.textContent = title;
      txt.appendChild(t);
      if (body) {
        const b = document.createElement("p");
        b.className = "mt-0.5 text-xs text-champagne/70";
        b.textContent = body;
        txt.appendChild(b);
      }
      el.append(star, txt);
      host.appendChild(el);
      gsap
        .timeline({ onComplete: () => el.remove() })
        .from(el, { y: 30, autoAlpha: 0, scale: 0.9, duration: 0.6, ease: "back.out(2)" })
        .from(star, { rotate: -180, scale: 0, duration: 0.8, ease: "magic" }, "<")
        .to(el, { autoAlpha: 0, y: -10, duration: 0.5, delay: 3.6 });
    });
  }, []);

  return (
    <div
      ref={root}
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-[75] flex w-[min(92vw,360px)] -translate-x-1/2 flex-col gap-2 md:left-auto md:right-6 md:translate-x-0"
    />
  );
}
