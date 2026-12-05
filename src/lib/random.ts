/**
 * Deterministic pseudo-random numbers.
 * Anything rendered on the server (SVG layouts, star positions…) must use a
 * seeded generator so that server HTML and client hydration match exactly.
 * Truly random values are only used inside effects / event handlers.
 */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function rand() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rand = ReturnType<typeof mulberry32>;

export const range = (r: Rand, min: number, max: number) => min + r() * (max - min);
export const pick = <T,>(r: Rand, arr: readonly T[]): T => arr[Math.floor(r() * arr.length)];

/** Round for stable SVG attribute strings. */
export const rd = (n: number, p = 2) => Math.round(n * 10 ** p) / 10 ** p;

/** Non-deterministic helpers for effects/handlers only. */
export const rnd = (min: number, max: number) => min + Math.random() * (max - min);
export const rndPick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
