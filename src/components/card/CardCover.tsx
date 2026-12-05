import { useId } from "react";
import { mulberry32, range, pick, rd } from "@/lib/random";
import type { TemplateId } from "@/lib/cards";
import { Foil, Holly, MONO, SCRIPT, SERIF, sparkle, star5 } from "./art";
import { Cute, Family, Funny, Reindeer, Romantic, Santa } from "./covers-extra";

/**
 * The front of the card. Ten illustrated covers drawn entirely in SVG
 * (viewBox 360×500, the card's proportions), so they stay razor sharp at
 * any size, from the picker thumbnails to the full-screen card.
 */
const COVERS = {
  elegant: Gilded,
  wonderland: Midnight,
  tree: Ruby,
  minimal: Snow,
  cute: Cute,
  santa: Santa,
  reindeer: Reindeer,
  funny: Funny,
  romantic: Romantic,
  family: Family,
} satisfies Record<TemplateId, (p: { id: string }) => React.ReactNode>;

export default function CardCover({ template }: { template: TemplateId }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const C = COVERS[template] ?? Gilded;
  return (
    <svg viewBox="0 0 360 500" className="absolute inset-0 h-full w-full" aria-hidden>
      <C id={id} />
    </svg>
  );
}

/* ───────────────────────── Evergreen & Gold ───────────────────────── */

const GREENS = ["#1f7a55", "#2a9467", "#15603f", "#3aa877", "#0f4d33"];
const WREATH = (() => {
  const r = mulberry32(7);
  const leaves = [];
  for (const [n, base, spread] of [
    [70, 92, 9],
    [70, 76, 9],
    [46, 84, 6],
  ] as const) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + range(r, -0.06, 0.06);
      const rad = base + range(r, -spread, spread);
      leaves.push({
        x: rd(180 + Math.cos(a) * rad),
        y: rd(196 + Math.sin(a) * rad),
        rot: rd((a * 180) / Math.PI + 90 + range(r, -55, 55)),
        c: pick(r, GREENS),
        l: rd(range(r, 12, 18)),
      });
    }
  }
  const berries = Array.from({ length: 26 }, () => {
    const a = range(r, 0, Math.PI * 2);
    const rad = 84 + range(r, -13, 13);
    return { x: rd(180 + Math.cos(a) * rad), y: rd(196 + Math.sin(a) * rad), r: rd(range(r, 3, 4.6)) };
  });
  const baubles = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * Math.PI * 2 + 0.3 + range(r, -0.1, 0.1);
    const rad = 84 + range(r, -6, 6);
    return { x: rd(180 + Math.cos(a) * rad), y: rd(196 + Math.sin(a) * rad) };
  });
  const dust = Array.from({ length: 40 }, () => ({ x: rd(range(r, 24, 336)), y: rd(range(r, 24, 476)), r: rd(range(r, 0.4, 1.3)), o: rd(range(r, 0.2, 0.7)) }));
  return { leaves, berries, baubles, dust };
})();

function Gilded({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor="#1b6b53" />
          <stop offset="0.55" stopColor="#0c3b2f" />
          <stop offset="1" stopColor="#05211a" />
        </radialGradient>
        <Foil id={`${id}foil`} />
        <radialGradient id={`${id}gold`} cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff6da" />
          <stop offset="0.45" stopColor="#f3c96b" />
          <stop offset="1" stopColor="#8a5a17" />
        </radialGradient>
        <linearGradient id={`${id}bow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e0344f" />
          <stop offset="1" stopColor="#8e1028" />
        </linearGradient>
        <pattern id={`${id}pt`} width="26" height="26" patternUnits="userSpaceOnUse">
          <path d={sparkle(13, 13, 3)} fill="#f3c96b" opacity="0.09" />
        </pattern>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      <rect width="360" height="500" fill={`url(#${id}pt)`} />
      {WREATH.dust.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#f3c96b" opacity={d.o} />
      ))}
      <rect x="14" y="14" width="332" height="472" rx="8" fill="none" stroke={`url(#${id}foil)`} strokeWidth="1.6" />
      <rect x="21" y="21" width="318" height="458" rx="4" fill="none" stroke="#f3c96b" strokeWidth="0.6" opacity="0.55" />
      {[
        [14, 14],
        [346, 14],
        [14, 486],
        [346, 486],
      ].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M${x} ${y - 6} L${x + 6} ${y} L${x} ${y + 6} L${x - 6} ${y}Z`} fill={`url(#${id}foil)`} />
      ))}

      {/* wreath */}
      <circle cx="180" cy="196" r="84" fill="none" stroke="#062a1f" strokeWidth="26" opacity="0.6" />
      {WREATH.leaves.map((l, i) => (
        <path key={i} d={`M0 0 Q${l.l / 2} -4.5 ${l.l} 0 Q${l.l / 2} 4.5 0 0Z`} fill={l.c} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) translate(${-l.l / 2} 0)`} />
      ))}
      {WREATH.berries.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r={b.r} fill="#c8243f" />
          <circle cx={b.x - b.r * 0.35} cy={b.y - b.r * 0.35} r={b.r * 0.3} fill="#fff" opacity="0.55" />
        </g>
      ))}
      {WREATH.baubles.map((b, i) => (
        <g key={i}>
          <circle cx={b.x} cy={b.y} r="7" fill={`url(#${id}gold)`} />
          <circle cx={b.x - 2.2} cy={b.y - 2.4} r="1.8" fill="#fff" opacity="0.8" />
        </g>
      ))}
      {/* velvet bow */}
      <g>
        <path d="M180 284 C 148 256 120 266 132 290 C 140 306 164 300 180 284Z" fill={`url(#${id}bow)`} />
        <path d="M180 284 C 212 256 240 266 228 290 C 220 306 196 300 180 284Z" fill={`url(#${id}bow)`} />
        <path d="M175 288 L 154 336 L 163 331 L 168 342 L 184 292Z" fill="#a8183a" />
        <path d="M185 288 L 206 336 L 197 331 L 192 342 L 176 292Z" fill="#c22243" />
        <ellipse cx="180" cy="286" rx="9" ry="8" fill="#b81c3c" />
        <path d="M140 280 C 146 272 158 272 166 280" stroke="#ff8ea1" strokeWidth="1.4" fill="none" opacity="0.5" />
      </g>
      <path d={star5(180, 196, 15)} fill={`url(#${id}foil)`} opacity="0.95" />

      <text x="180" y="384" textAnchor="middle" fontSize="60" fill={`url(#${id}foil)`} style={SCRIPT}>
        Merry
      </text>
      <text x="180" y="440" textAnchor="middle" fontSize="64" fill={`url(#${id}foil)`} style={SCRIPT}>
        Christmas
      </text>
      <text x="180" y="470" textAnchor="middle" fontSize="8.5" letterSpacing="3.5" fill="#f3c96b" opacity="0.8" style={MONO}>
        SEASON&apos;S GREETINGS · 2026
      </text>
    </>
  );
}

/* ───────────────────────── Silent Night ───────────────────────── */

const NIGHT = (() => {
  const r = mulberry32(21);
  const stars = Array.from({ length: 80 }, () => ({ x: rd(range(r, 6, 354)), y: rd(range(r, 6, 330)), r: rd(range(r, 0.4, 1.5)), o: rd(range(r, 0.35, 1)) }));
  const flakes = Array.from({ length: 46 }, () => ({ x: rd(range(r, 4, 356)), y: rd(range(r, 4, 496)), r: rd(range(r, 0.8, 2.2)) }));
  const lights: { x: number; y: number; c: string }[] = [];
  const tiers = [
    [250, 300, 30],
    [276, 338, 44],
    [304, 380, 58],
  ];
  for (const [top, bot, half] of tiers) {
    for (let i = 0; i < 9; i++) {
      const y = range(r, top + 14, bot - 4);
      const w = ((y - top) / (bot - top)) * half * 0.85;
      lights.push({ x: rd(180 + range(r, -w, w)), y: rd(y), c: pick(r, ["#ffd77a", "#ff6f86", "#9fd3ff", "#ffffff"]) });
    }
  }
  return { stars, flakes, lights };
})();

function Midnight({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#030820" />
          <stop offset="0.55" stopColor="#0d1c4f" />
          <stop offset="1" stopColor="#23397d" />
        </linearGradient>
        <radialGradient id={`${id}moon`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff3cf" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff3cf" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}snow`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2f6ff" />
          <stop offset="1" stopColor="#b8c7ee" />
        </linearGradient>
        <linearGradient id={`${id}tree`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#11553e" />
          <stop offset="0.5" stopColor="#1d7a57" />
          <stop offset="1" stopColor="#0c4030" />
        </linearGradient>
        <radialGradient id={`${id}glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd77a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
        <Foil id={`${id}foil`} />
      </defs>
      <rect width="360" height="500" fill={`url(#${id}sky)`} />
      {NIGHT.stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
      ))}
      {[
        [40, 60],
        [318, 170],
        [70, 210],
        [250, 40],
      ].map(([x, y]) => (
        <path key={`${x}`} d={sparkle(x, y, 7)} fill="#fff4d6" />
      ))}
      <circle cx="286" cy="84" r="70" fill={`url(#${id}moon)`} />
      <circle cx="286" cy="84" r="26" fill="#fff4d6" />
      <circle cx="278" cy="78" r="5" fill="#e9dcb8" opacity="0.7" />
      <circle cx="293" cy="92" r="3.5" fill="#e9dcb8" opacity="0.7" />

      <text x="160" y="140" textAnchor="middle" fontSize="58" fill={`url(#${id}foil)`} style={SCRIPT}>
        Merry
      </text>
      <text x="184" y="198" textAnchor="middle" fontSize="62" fill={`url(#${id}foil)`} style={SCRIPT}>
        Christmas
      </text>

      <path d="M0 360 Q 90 296 190 330 T 360 306 L360 500 L0 500Z" fill="#1a3378" opacity="0.9" />
      <circle cx="180" cy="320" r="120" fill={`url(#${id}glow)`} />
      {/* houses */}
      <g>
        <path d="M34 382 L34 352 L58 332 L82 352 L82 382Z" fill="#0b1640" />
        <path d="M30 354 L58 328 L86 354 L80 354 L58 335 L36 354Z" fill="#f2f6ff" />
        <rect x="44" y="360" width="9" height="9" fill="#ffd77a" />
        <rect x="62" y="360" width="9" height="9" fill="#ffd77a" />
        <path d="M282 376 L282 352 L302 336 L322 352 L322 376Z" fill="#0b1640" />
        <path d="M278 354 L302 332 L326 354 L320 354 L302 339 L284 354Z" fill="#f2f6ff" />
        <rect x="297" y="358" width="10" height="11" fill="#ffd77a" />
      </g>
      <path d="M0 404 Q 120 352 220 386 T 360 372 L360 500 L0 500Z" fill={`url(#${id}snow)`} />
      {/* the tree */}
      <rect x="172" y="378" width="16" height="16" rx="2" fill="#4a2c1d" />
      <path d="M180 304 L122 382 L238 382Z" fill={`url(#${id}tree)`} />
      <path d="M180 276 L136 340 L224 340Z" fill={`url(#${id}tree)`} />
      <path d="M180 250 L150 302 L210 302Z" fill={`url(#${id}tree)`} />
      {NIGHT.lights.map((l, i) => (
        <g key={i}>
          <circle cx={l.x} cy={l.y} r="4.5" fill={l.c} opacity="0.3" />
          <circle cx={l.x} cy={l.y} r="1.9" fill={l.c} />
        </g>
      ))}
      <circle cx="180" cy="244" r="16" fill={`url(#${id}glow)`} />
      <path d={star5(180, 244, 11)} fill={`url(#${id}foil)`} />
      {NIGHT.flakes.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#fff" opacity="0.75" />
      ))}
      <text x="180" y="476" textAnchor="middle" fontSize="8.5" letterSpacing="3.5" fill="#1a3378" style={MONO}>
        ALL IS CALM · ALL IS BRIGHT
      </text>
    </>
  );
}

/* ───────────────────────── Ruby Red ───────────────────────── */

function Snowflake({ x, y, s = 7, c }: { x: number; y: number; s?: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={c} strokeWidth="1.3" strokeLinecap="round">
      {[0, 60, 120].map((a) => (
        <line key={a} x1={-s} y1="0" x2={s} y2="0" transform={`rotate(${a})`} />
      ))}
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d={`M${s * 0.55} 0 l${s * 0.3} ${-s * 0.25} M${s * 0.55} 0 l${s * 0.3} ${s * 0.25}`} transform={`rotate(${a})`} fill="none" />
      ))}
    </g>
  );
}

function Ruby({ id }: { id: string }) {
  const cream = "#ffe9c4";
  const zig = (y: number, h: number) => {
    let d = `M0 ${y}`;
    for (let x = 0; x <= 360; x += 12) d += ` L${x + 6} ${y - h} L${x + 12} ${y}`;
    return d;
  };
  const baubles = [
    { x: 92, len: 96, r: 30, a: "#fff3cf", b: "#d9a640", c: "#7a4d10" },
    { x: 182, len: 150, r: 40, a: "#ffffff", b: "#e9edf7", c: "#a9b3cc" },
    { x: 270, len: 78, r: 26, a: "#7fe3bd", b: "#1f8a65", c: "#0d3b30" },
  ];
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#d6334f" />
          <stop offset="0.55" stopColor="#951632" />
          <stop offset="1" stopColor="#5a0a1d" />
        </radialGradient>
        <Foil id={`${id}foil`} />
        {baubles.map((b, i) => (
          <radialGradient key={i} id={`${id}b${i}`} cx="35%" cy="30%" r="75%">
            <stop offset="0" stopColor={b.a} />
            <stop offset="0.5" stopColor={b.b} />
            <stop offset="1" stopColor={b.c} />
          </radialGradient>
        ))}
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      {/* hanging baubles */}
      {baubles.map((b, i) => {
        const cy = b.len + b.r;
        return (
          <g key={i}>
            <line x1={b.x} y1="0" x2={b.x} y2={b.len - 6} stroke="#f3c96b" strokeWidth="1" opacity="0.8" />
            <rect x={b.x - 7} y={b.len - 8} width="14" height="10" rx="2" fill={`url(#${id}foil)`} />
            <circle cx={b.x} cy={cy} r={b.r} fill={`url(#${id}b${i})`} />
            {i === 1 && (
              <>
                <ellipse cx={b.x} cy={cy} rx={b.r} ry={b.r * 0.22} fill="none" stroke="#b3344f" strokeWidth="5" />
                <ellipse cx={b.x} cy={cy} rx={b.r} ry={b.r * 0.22} fill="none" stroke="#f3c96b" strokeWidth="1.2" />
                <Snowflake x={b.x} y={cy - b.r * 0.55} s={6} c="#b3344f" />
              </>
            )}
            <ellipse cx={b.x - b.r * 0.35} cy={cy - b.r * 0.4} rx={b.r * 0.22} ry={b.r * 0.12} fill="#fff" opacity="0.7" transform={`rotate(-35 ${b.x - b.r * 0.35} ${cy - b.r * 0.4})`} />
          </g>
        );
      })}
      {[
        [40, 40],
        [326, 210],
        [36, 250],
        [140, 60],
      ].map(([x, y]) => (
        <Snowflake key={`${x}${y}`} x={x} y={y} s={6} c="#ffd1dc" />
      ))}

      <text x="180" y="300" textAnchor="middle" fontSize="66" fill={`url(#${id}foil)`} style={SCRIPT}>
        Merry
      </text>
      <text x="180" y="362" textAnchor="middle" fontSize="70" fill={`url(#${id}foil)`} style={SCRIPT}>
        Christmas
      </text>
      <text x="180" y="392" textAnchor="middle" fontSize="15" fontStyle="italic" fill={cream} opacity="0.85" style={SERIF}>
        &amp; a very happy New Year
      </text>

      {/* fair-isle knit band */}
      <rect y="412" width="360" height="88" fill="#6a0d20" />
      <rect y="412" width="360" height="2" fill="#f3c96b" opacity="0.7" />
      <path d={zig(428, 7)} fill="none" stroke={cream} strokeWidth="1.6" />
      {Array.from({ length: 9 }, (_, i) => (
        <Snowflake key={i} x={20 + i * 40} y={454} s={7} c={cream} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <path key={i} d={`M${40 + i * 40} 448 l5 6 l-5 6 l-5 -6Z`} fill="#f3c96b" />
      ))}
      <path d={zig(486, 7)} fill="none" stroke={cream} strokeWidth="1.6" />
    </>
  );
}

/* ───────────────────────── First Snow ───────────────────────── */

const SNOWTREE = (() => {
  const pts: [number, number][] = [[180, 82]];
  for (let i = 0; i < 9; i++) {
    const y = 100 + i * 23;
    const w = 14 + i * 10.5;
    pts.push([180 - w, y], [180 + w, y + 11.5]);
  }
  const r = mulberry32(5);
  const flakes = Array.from({ length: 34 }, () => ({ x: rd(range(r, 24, 336)), y: rd(range(r, 30, 330)), r: rd(range(r, 1, 2.4)) }));
  return { pts, flakes };
})();

function Snow({ id }: { id: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="40%" r="80%">
          <stop offset="0" stopColor="#fffbf1" />
          <stop offset="1" stopColor="#efe3c7" />
        </radialGradient>
        <linearGradient id={`${id}gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e7c27a" />
          <stop offset="0.5" stopColor="#b9852f" />
          <stop offset="1" stopColor="#e2b85f" />
        </linearGradient>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      <rect x="16" y="16" width="328" height="468" fill="none" stroke="#c9a66b" strokeWidth="0.8" />
      <rect x="22" y="22" width="316" height="456" fill="none" stroke="#c9a66b" strokeWidth="0.4" />
      {SNOWTREE.flakes.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#9fb7d9" opacity="0.45" />
      ))}
      <polyline points={SNOWTREE.pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="#134a3a" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
      {SNOWTREE.pts.slice(1).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={3.6} fill={i % 2 ? "#b3344f" : `url(#${id}gold)`} />
      ))}
      <line x1="180" y1="316" x2="180" y2="334" stroke="#6b4a2e" strokeWidth="3" strokeLinecap="round" />
      <path d={star5(180, 72, 13)} fill={`url(#${id}gold)`} />
      <Holly x={180} y={346} s={0.8} leaf="#134a3a" berry="#b3344f" />

      <text x="180" y="398" textAnchor="middle" fontSize="54" fill="#134a3a" style={SCRIPT}>
        Merry
      </text>
      <text x="180" y="448" textAnchor="middle" fontSize="60" fill="#b3344f" style={SCRIPT}>
        Christmas
      </text>
      <text x="180" y="474" textAnchor="middle" fontSize="8.5" letterSpacing="4" fill="#b9852f" style={MONO}>
        — 2026 —
      </text>
    </>
  );
}
