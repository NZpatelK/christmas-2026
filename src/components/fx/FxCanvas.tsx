"use client";

import { useEffect, useRef } from "react";
import { fx } from "@/lib/fx";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/** Mounts the shared particle layer (see lib/fx.ts). */
export default function FxCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    fx.reduced = prefersReducedMotion();
    return fx.attach(ref.current!);
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-[90] h-full w-full" />;
}
