import type { GiftItem, IllustratedGift } from "@/lib/cards";

/**
 * The gifts themselves: original plush-style illustrations (viewBox 200×200)
 * and big glowing emoji. Parts tagged `data-wave` / `data-blink` carry their SVG pivot
 * ("x y" in viewBox units) and are animated by the reveal so the characters come alive.
 */

const DARK = "#3b2417";

function Eyes({ x1, x2, y, r = 5 }: { x1: number; x2: number; y: number; r?: number }) {
  return (
    <g data-blink={`100 ${y}`}>
      <circle cx={x1} cy={y} r={r} fill={DARK} />
      <circle cx={x2} cy={y} r={r} fill={DARK} />
      <circle cx={x1 - r * 0.35} cy={y - r * 0.4} r={r * 0.35} fill="#fff" />
      <circle cx={x2 - r * 0.35} cy={y - r * 0.4} r={r * 0.35} fill="#fff" />
    </g>
  );
}

function Teddy() {
  const b = "#b07a4f";
  const l = "#ecc9a0";
  return (
    <>
      <circle cx="60" cy="50" r="22" fill={b} />
      <circle cx="140" cy="50" r="22" fill={b} />
      <circle cx="60" cy="50" r="11" fill={l} />
      <circle cx="140" cy="50" r="11" fill={l} />
      <ellipse cx="72" cy="186" rx="20" ry="12" fill={b} />
      <ellipse cx="128" cy="186" rx="20" ry="12" fill={b} />
      <circle cx="72" cy="187" r="7" fill={l} />
      <circle cx="128" cy="187" r="7" fill={l} />
      <ellipse cx="100" cy="150" rx="46" ry="40" fill={b} />
      <ellipse cx="100" cy="156" rx="27" ry="25" fill={l} />
      <ellipse cx="56" cy="146" rx="14" ry="24" fill={b} transform="rotate(25 56 146)" />
      {/* raised arm: one rounded stroke from shoulder to paw, pivoting at the shoulder */}
      <g data-wave="134 140">
        <path d="M134 140 L160 104" stroke={b} strokeWidth="27" strokeLinecap="round" />
        <circle cx="160" cy="104" r="8" fill={l} />
      </g>
      <circle cx="100" cy="82" r="46" fill={b} />
      <ellipse cx="100" cy="100" rx="21" ry="16" fill={l} />
      <ellipse cx="100" cy="92" rx="8" ry="5.5" fill={DARK} />
      <path d="M100 97 L100 104 M92 105 Q100 112 108 105" stroke={DARK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <Eyes x1={81} x2={119} y={76} />
      <circle cx="70" cy="96" r="7" fill="#ff8fa3" opacity="0.55" />
      <circle cx="130" cy="96" r="7" fill="#ff8fa3" opacity="0.55" />
      <path d="M100 126 L80 116 L80 136Z M100 126 L120 116 L120 136Z" fill="#d6334f" />
      <circle cx="100" cy="126" r="6" fill="#b3203a" />
    </>
  );
}

function Penguin() {
  return (
    <>
      <ellipse cx="80" cy="190" rx="16" ry="7" fill="#ff9d3d" />
      <ellipse cx="120" cy="190" rx="16" ry="7" fill="#ff9d3d" />
      <ellipse cx="100" cy="126" rx="56" ry="68" fill="#23364d" />
      <ellipse cx="100" cy="140" rx="38" ry="50" fill="#ffffff" />
      <ellipse cx="100" cy="90" rx="34" ry="26" fill="#ffffff" />
      <path d="M46 116 Q24 146 34 170 Q48 152 54 128Z" fill="#23364d" />
      <g data-wave="152 120">
        <path d="M150 116 Q186 86 180 60 Q164 76 146 104Z" fill="#23364d" />
      </g>
      <Eyes x1={86} x2={114} y={84} r={5} />
      <path d="M92 96 L108 96 L100 106Z" fill="#ff9d3d" />
      <circle cx="74" cy="100" r="6" fill="#ffb3c1" opacity="0.85" />
      <circle cx="126" cy="100" r="6" fill="#ffb3c1" opacity="0.85" />
      <path d="M58 118 Q100 136 142 118 L142 130 Q100 148 58 130Z" fill="#d6334f" />
      <path d="M120 128 L130 162 L114 162 L110 132Z" fill="#b3203a" />
      <path d="M60 64 Q64 30 100 28 Q136 30 140 64Z" fill="#1f8a65" />
      <rect x="56" y="56" width="88" height="14" rx="7" fill="#fff" />
      <circle cx="100" cy="24" r="10" fill="#fff" />
    </>
  );
}

function Bunny() {
  const c = "#fff6ec";
  const p = "#ffc2cf";
  return (
    <>
      <ellipse cx="80" cy="44" rx="15" ry="40" fill={c} stroke="#ead9c6" strokeWidth="2" transform="rotate(-12 80 44)" />
      <ellipse cx="80" cy="46" rx="7" ry="28" fill={p} transform="rotate(-12 80 46)" />
      <g data-wave="118 78">
        <ellipse cx="124" cy="44" rx="15" ry="40" fill={c} stroke="#ead9c6" strokeWidth="2" transform="rotate(14 124 44)" />
        <ellipse cx="124" cy="46" rx="7" ry="28" fill={p} transform="rotate(14 124 46)" />
      </g>
      <ellipse cx="76" cy="188" rx="20" ry="10" fill={c} stroke="#ead9c6" strokeWidth="2" />
      <ellipse cx="124" cy="188" rx="20" ry="10" fill={c} stroke="#ead9c6" strokeWidth="2" />
      <ellipse cx="100" cy="154" rx="42" ry="38" fill={c} stroke="#ead9c6" strokeWidth="2" />
      <circle cx="100" cy="100" r="40" fill={c} stroke="#ead9c6" strokeWidth="2" />
      <Eyes x1={84} x2={116} y={96} r={5} />
      <ellipse cx="100" cy="110" rx="6" ry="4.5" fill="#ff8fa3" />
      <path d="M100 114 L100 120 M93 122 Q100 127 107 122" stroke="#c9707f" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M70 110 L52 106 M70 116 L52 118 M130 110 L148 106 M130 116 L148 118" stroke="#d8c3ad" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="74" cy="114" r="6" fill={p} opacity="0.8" />
      <circle cx="126" cy="114" r="6" fill={p} opacity="0.8" />
      <path d="M100 168 C 82 152 84 136 100 146 C 116 136 118 152 100 168Z" fill="#e0475f" />
      <ellipse cx="72" cy="150" rx="12" ry="9" fill={c} stroke="#ead9c6" strokeWidth="2" />
      <ellipse cx="128" cy="150" rx="12" ry="9" fill={c} stroke="#ead9c6" strokeWidth="2" />
    </>
  );
}

function Stocking() {
  return (
    <>
      <g data-wave="74 60">
        <path d="M74 60 L74 18 Q74 6 86 6 Q98 6 98 18" stroke="#d6334f" strokeWidth="10" fill="none" strokeLinecap="round" />
        <path d="M74 60 L74 18 Q74 6 86 6 Q98 6 98 18" stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray="6 8" />
      </g>
      <rect x="106" y="22" width="40" height="38" rx="4" fill="#1f8a65" />
      <rect x="122" y="22" width="8" height="38" fill="#f3c96b" />
      <path d="M126 22 C 112 8 104 16 114 22 M126 22 C 140 8 148 16 138 22" stroke="#f3c96b" strokeWidth="4" fill="none" />
      <path d="M56 52 L150 52 L150 132 Q150 160 124 172 L60 190 Q30 196 26 170 Q24 150 52 140 L56 138Z" fill="#d6334f" />
      <path d="M56 52 L150 52 L150 132 Q150 160 124 172 L60 190 Q30 196 26 170 Q24 150 52 140 L56 138Z" fill="none" stroke="#a3172f" strokeWidth="3" />
      <path d="M70 100 L76 112 L90 112 L79 120 L83 134 L70 126 L57 134 L61 120 L50 112 L64 112Z" fill="#f3c96b" transform="translate(30 -6)" />
      <rect x="48" y="40" width="110" height="30" rx="12" fill="#ffffff" />
      <circle cx="64" cy="55" r="4" fill="#efe4d6" />
      <circle cx="90" cy="50" r="3" fill="#efe4d6" />
      <circle cx="128" cy="58" r="4" fill="#efe4d6" />
      <Eyes x1={84} x2={116} y={148} r={4} />
      <path d="M92 158 Q100 164 108 158" stroke={DARK} strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  );
}

function Gingerbread() {
  const g = "#b86b34";
  return (
    <>
      <rect x="22" y="94" width="56" height="28" rx="14" fill={g} transform="rotate(20 50 108)" />
      <g data-wave="128 112">
        <rect x="122" y="80" width="56" height="28" rx="14" fill={g} transform="rotate(-35 150 94)" />
        <path d="M154 99 l5 -9 l5 9 l5 -9" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" transform="rotate(-35 150 94)" />
      </g>
      <rect x="62" y="132" width="28" height="64" rx="14" fill={g} transform="rotate(10 76 164)" />
      <rect x="110" y="132" width="28" height="64" rx="14" fill={g} transform="rotate(-10 124 164)" />
      <rect x="66" y="88" width="68" height="84" rx="28" fill={g} />
      <circle cx="100" cy="58" r="38" fill={g} />
      <path d="M28 110 l6 -8 l6 8 l6 -8" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" transform="rotate(20 40 104)" />
      <path d="M66 182 l6 6 l6 -6 l6 6 M114 182 l6 -6 l6 6 l6 -6" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <Eyes x1={86} x2={114} y={52} r={5} />
      <path d="M86 70 Q100 82 114 70" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="74" cy="68" r="6" fill="#ff8a9b" opacity="0.7" />
      <circle cx="126" cy="68" r="6" fill="#ff8a9b" opacity="0.7" />
      <circle cx="100" cy="110" r="6" fill="#d6334f" />
      <circle cx="100" cy="132" r="6" fill="#1f8a65" />
      <circle cx="100" cy="154" r="6" fill="#d6334f" />
      <path d="M86 92 L100 100 L114 92 L114 104 L100 98 L86 104Z" fill="#1f8a65" />
    </>
  );
}

function Snowman() {
  return (
    <>
      <circle cx="100" cy="148" r="48" fill="#ffffff" stroke="#d6e8f5" strokeWidth="2.5" />
      <circle cx="100" cy="78" r="36" fill="#ffffff" stroke="#d6e8f5" strokeWidth="2.5" />
      <circle cx="100" cy="134" r="5" fill="#2b3a4a" />
      <circle cx="100" cy="156" r="5" fill="#2b3a4a" />
      <Eyes x1={88} x2={112} y={72} r={4.5} />
      <path d="M100 82 L126 89 L100 91Z" fill="#ff8a3d" />
      <circle cx="80" cy="88" r="6" fill="#ffb3c1" opacity="0.8" />
      <circle cx="120" cy="88" r="6" fill="#ffb3c1" opacity="0.8" />
      <path d="M90 98 Q100 104 110 98" stroke="#2b3a4a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M66 108 Q100 122 134 108 L134 120 Q100 134 66 120Z" fill="#1f8a65" />
      <path d="M116 118 L126 156 L110 156 L106 122Z" fill="#17704f" />
      <path d="M52 140 L18 112 M28 120 L18 124 M28 120 L26 108" stroke="#7a4d2b" strokeWidth="4.5" strokeLinecap="round" />
      <g data-wave="148 136">
        <path d="M148 136 L182 104 M172 112 L184 114 M172 112 L172 100" stroke="#7a4d2b" strokeWidth="4.5" strokeLinecap="round" />
      </g>
      <rect x="70" y="40" width="60" height="10" rx="3" fill="#23364d" />
      <rect x="80" y="8" width="40" height="36" rx="4" fill="#23364d" />
      <rect x="80" y="32" width="40" height="7" fill="#d6334f" />
      <circle cx="113" cy="35" r="5" fill="#2a9467" />
    </>
  );
}

const ART: Record<IllustratedGift, () => React.ReactNode> = { teddy: Teddy, penguin: Penguin, bunny: Bunny, stocking: Stocking, gingerbread: Gingerbread, snowman: Snowman };

export const isIllustrated = (g: GiftItem): g is IllustratedGift => g in ART;

/** Renders any gift. Sized in `em`, 12em square. */
export function GiftVisual({ item, className = "" }: { item: GiftItem; className?: string }) {
  if (item === "mystery") {
    return (
      <div className={`relative grid h-[12em] w-[12em] place-items-center ${className}`}>
        <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(closest-side,rgba(243,201,107,0.55),transparent)]" />
        <span className="relative font-display text-[7em] italic leading-none text-gold">?</span>
      </div>
    );
  }
  if (isIllustrated(item)) {
    const A = ART[item];
    return (
      <div className={`relative h-[12em] w-[12em] ${className}`}>
        <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(255,226,160,0.5),transparent)]" />
        <svg viewBox="0 0 200 200" className="relative h-full w-full overflow-visible drop-shadow-[0_0.6em_0.8em_rgba(0,0,0,0.35)]" aria-hidden>
          <A />
        </svg>
      </div>
    );
  }
  return (
    <div className={`relative grid h-[12em] w-[12em] place-items-center ${className}`}>
      <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(closest-side,rgba(255,226,160,0.55),transparent)]" />
      <span className="relative text-[7.2em] leading-none drop-shadow-[0_0.08em_0.12em_rgba(0,0,0,0.35)]" role="img" aria-label="gift">
        {item}
      </span>
    </div>
  );
}
