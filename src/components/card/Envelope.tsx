import { mulberry32, range, rd } from "@/lib/random";
import type { TemplateId } from "@/lib/cards";
import { TEMPLATES } from "./templates";
import { MONO, SCRIPT, SERIF, star5 } from "./art";

/**
 * A layered envelope (24em × 16em) centred on the 22.5em × 31.25em stage.
 * The layers sit at different z-indexes so the card can live *inside* it:
 * back (1) → card (2) → front pocket (3) → flap (4) → wax seal (5).
 */
const BOX = "absolute left-[-0.75em] top-[7.625em] h-[16em] w-[24em]";

const WAX = (() => {
  const r = mulberry32(11);
  let d = "";
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    const rr = 21 + range(r, -1.6, 1.8);
    d += `${i ? "L" : "M"}${rd(24 + Math.cos(a) * rr)} ${rd(24 + Math.sin(a) * rr)}`;
  }
  return d + "Z";
})();

/** The address has about 180 units of room left of the stamp: long names get a smaller size, and as a last resort are squeezed to fit. */
const ROOM = 180;
function fitText(text: string, size: number, charWidth: number) {
  const fontSize = Math.max(11 * (size / 24), Math.min(size, ROOM / (text.length * charWidth)));
  return text.length * charWidth * fontSize > ROOM ? { fontSize, textLength: ROOM, lengthAdjust: "spacingAndGlyphs" as const } : { fontSize };
}

export function Envelope({ template, to, from }: { template: TemplateId; to: string; from: string }) {
  const e = TEMPLATES[template].envelope;
  const seal = TEMPLATES[template].seal;
  const lid = `env-${template}`;
  return (
    <>
      <div data-wrap-part aria-hidden className="absolute left-[1em] top-[24.4em] h-[2.4em] w-[20.5em] rounded-[50%] bg-black/45 blur-[14px]" />

      {/* back + liner */}
      <svg data-wrap-part viewBox="0 0 240 160" className={`${BOX} z-[1] overflow-visible`} aria-hidden>
        <defs>
          <pattern id={`${lid}-liner`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="14" height="14" fill={e.dark} />
            <rect width="7" height="14" fill={e.liner} opacity="0.35" />
          </pattern>
        </defs>
        <rect width="240" height="160" rx="6" fill={e.dark} />
        <path d="M8 4 L232 4 L120 84Z" fill={`url(#${lid}-liner)`} />
      </svg>

      {/* front pocket */}
      <svg data-wrap-part viewBox="0 0 240 160" className={`${BOX} z-[3] overflow-visible`} aria-hidden>
        <defs>
          <linearGradient id={`${lid}-l`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor={e.base} />
            <stop offset="1" stopColor={e.dark} />
          </linearGradient>
          <linearGradient id={`${lid}-b`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={e.light} />
            <stop offset="1" stopColor={e.base} />
          </linearGradient>
        </defs>
        <path d="M0 6 Q0 0 6 0 L122 88 L6 160 Q0 160 0 154Z" fill={`url(#${lid}-l)`} />
        <path d="M240 6 Q240 0 234 0 L118 88 L234 160 Q240 160 240 154Z" fill={`url(#${lid}-l)`} />
        <path d="M0 154 L120 70 L240 154 Q240 160 234 160 L6 160 Q0 160 0 154Z" fill={`url(#${lid}-b)`} />
        <path d="M0 154 L120 70 L240 154" fill="none" stroke="#000" strokeOpacity="0.18" strokeWidth="1" />
        {/* stamp + postmark */}
        <g transform="translate(196 104) rotate(4)">
          <rect x="-1.5" y="-1.5" width="31" height="37" fill="#fffaf0" stroke="#fffaf0" strokeWidth="3" strokeDasharray="2 2" />
          <rect x="2" y="2" width="24" height="30" fill="#0d3b30" />
          <path d="M14 7 L7 22 L21 22Z" fill="#1f8a65" />
          <path d={star5(14, 7, 3)} fill="#f3c96b" />
          <text x="14" y="29.5" textAnchor="middle" fontSize="4" fill="#efdcb0" style={MONO}>
            2026
          </text>
        </g>
        <g transform="translate(184 118)" opacity="0.55" stroke={e.ink} fill="none" strokeWidth="0.8">
          <circle r="13" />
          <path d="M14 -4 q6 -3 12 0 t12 0 M14 2 q6 -3 12 0 t12 0 M14 8 q6 -3 12 0 t12 0" />
          <text y="2" textAnchor="middle" fontSize="4.2" fill={e.ink} stroke="none" letterSpacing="0.6" style={MONO}>
            NORTH POLE
          </text>
        </g>
        <text x="104" y="128" textAnchor="middle" {...fitText(`For ${to.trim() || "you"}`, 24, 0.44)} fill={e.ink} style={SCRIPT}>
          For {to.trim() || "you"}
        </text>
        {from.trim() && (
          <text x="104" y="144" textAnchor="middle" {...fitText(`with love from ${from.trim()}`, 8, 0.5)} fontStyle="italic" fill={e.ink} opacity="0.75" style={SERIF}>
            with love from {from.trim()}
          </text>
        )}
      </svg>

      {/* flap */}
      <svg data-wrap-part data-flap viewBox="0 0 240 96" className="absolute left-[-0.75em] top-[7.625em] z-[4] h-[9.6em] w-[24em] overflow-visible" aria-hidden>
        <defs>
          <linearGradient id={`${lid}-f`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={e.base} />
            <stop offset="1" stopColor={e.light} />
          </linearGradient>
        </defs>
        <path d="M0 6 Q0 0 6 0 L234 0 Q240 0 240 6 L128 88 Q120 94 112 88Z" fill={`url(#${lid}-f)`} />
        <path d="M2 4 L118 89" stroke="#000" strokeOpacity="0.15" strokeWidth="1.4" />
        <path d="M238 4 L122 89" stroke="#000" strokeOpacity="0.15" strokeWidth="1.4" />
      </svg>

      {/* wax seal: two halves so it can crack open */}
      {(["l", "r"] as const).map((side) => (
        <svg
          key={side}
          data-wrap-part
          {...{ [`data-seal-${side}`]: "" }}
          viewBox="0 0 48 48"
          className="absolute left-[9.05em] top-[14em] z-[5] h-[4.4em] w-[4.4em] overflow-visible drop-shadow-[0_3px_4px_rgba(0,0,0,0.45)]"
          style={{
            clipPath:
              side === "l"
                ? "polygon(0 0, 53% 0, 47% 22%, 56% 41%, 45% 61%, 54% 80%, 48% 100%, 0 100%)"
                : "polygon(53% 0, 100% 0, 100% 100%, 48% 100%, 54% 80%, 45% 61%, 56% 41%, 47% 22%)",
          }}
          aria-hidden
        >
          <path d={WAX} fill={seal} />
          <circle cx="24" cy="24" r="14.5" fill="none" stroke="#000" strokeOpacity="0.28" strokeWidth="1.6" />
          <circle cx="24" cy="24" r="13" fill="none" stroke="#fff" strokeOpacity="0.2" strokeWidth="0.8" />
          <path d={star5(24, 24, 8.5)} fill="#000" opacity="0.25" transform="translate(0.6 0.8)" />
          <path d={star5(24, 24, 8.5)} fill={seal} stroke="#fff" strokeOpacity="0.35" strokeWidth="0.6" />
          <ellipse cx="17" cy="14" rx="5" ry="2.4" fill="#fff" opacity="0.28" transform="rotate(-30 17 14)" />
        </svg>
      ))}
    </>
  );
}
