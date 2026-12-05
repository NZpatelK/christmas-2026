/** Small shared SVG helpers for the card artwork. */
import { rd } from "@/lib/random";

export const SCRIPT = { fontFamily: "var(--font-script), cursive" } as const;
export const MONO = { fontFamily: "var(--font-geist-mono), monospace" } as const;
export const SERIF = { fontFamily: "var(--font-instrument), serif" } as const;

/** Five-pointed star path centred on (cx, cy). */
export function star5(cx: number, cy: number, R: number, r = R * 0.45) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r : R;
    d += `${i ? "L" : "M"}${rd(cx + Math.cos(a) * rr)} ${rd(cy + Math.sin(a) * rr)}`;
  }
  return d + "Z";
}

/** Four-pointed sparkle centred on (cx, cy). */
export function sparkle(cx: number, cy: number, R: number) {
  const r = R * 0.18;
  return `M${cx} ${cy - R} L${cx + r} ${cy - r} L${cx + R} ${cy} L${cx + r} ${cy + r} L${cx} ${cy + R} L${cx - r} ${cy + r} L${cx - R} ${cy} L${cx - r} ${cy - r}Z`;
}

/** Gold-foil gradient definition. */
export function Foil({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.35">
      <stop offset="0" stopColor="#fff3cf" />
      <stop offset="0.22" stopColor="#f3c96b" />
      <stop offset="0.45" stopColor="#b9852f" />
      <stop offset="0.62" stopColor="#ffeab3" />
      <stop offset="0.8" stopColor="#d9a640" />
      <stop offset="1" stopColor="#fff0c4" />
    </linearGradient>
  );
}

/** A sprig of holly: two leaves and three berries. */
export function Holly({ x, y, s = 1, leaf = "#1f6b4f", berry = "#c8243f" }: { x: number; y: number; s?: number; leaf?: string; berry?: string }) {
  const L = "M0 0 C 6 -7 13 -3 16 -9 C 18 -3 25 -6 28 -1 C 24 1 26 6 30 8 C 22 9 18 13 16 18 C 13 12 6 13 0 0Z";
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={L} fill={leaf} transform="rotate(-160) translate(0 -4)" />
      <path d={L} fill={leaf} transform="rotate(-20) translate(0 -4)" opacity="0.92" />
      <circle cx="-4" cy="-3" r="5" fill={berry} />
      <circle cx="5" cy="-4" r="5" fill={berry} />
      <circle cx="0" cy="4" r="5" fill={berry} />
      <circle cx="-5.5" cy="-5" r="1.4" fill="#fff" opacity="0.6" />
      <circle cx="3.5" cy="-6" r="1.4" fill="#fff" opacity="0.6" />
    </g>
  );
}
