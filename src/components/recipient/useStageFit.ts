"use client";

import { useEffect, useState, type RefObject } from "react";

/** Design size of every stage, in px. Stages are laid out at this size and scaled to fit the screen. */
export const STAGE_W = 360;
export const STAGE_H = 500;

/** Scale factor for a stage living inside `area`, plus whether the screen is portrait (phones). */
export function useStageFit(area: RefObject<HTMLElement | null>) {
  const [fit, setFit] = useState({ s: 1, portrait: true });
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      if (!w || !h) return;
      const portrait = w < 720 || w / h < 1.1;
      const s = Math.max(0.42, Math.min(portrait ? (w - 40) / 384 : w / (STAGE_W * 2 + 80), h / (STAGE_H + 30), 1.35));
      setFit({ s, portrait });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [area]);
  return fit;
}
