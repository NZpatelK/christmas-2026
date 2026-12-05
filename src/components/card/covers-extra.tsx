/**
 * Six more card covers (viewBox 360×500): Cute Friends, Santa Claus,
 * Reindeer, Funny, Romantic and Family. Original illustrations, all SVG.
 */
import { mulberry32, range, rd } from "@/lib/random";
import { Foil, Holly, MONO, SCRIPT, SERIF, sparkle, star5 } from "./art";

const dots = (seed: number, n: number, y1 = 0, y2 = 500) => {
  const r = mulberry32(seed);
  return Array.from({ length: n }, () => ({ x: rd(range(r, 8, 352)), y: rd(range(r, y1, y2)), r: rd(range(r, 1, 2.6)) }));
};
const CUTE_FLAKES = dots(31, 40, 0, 360);
const SANTA_FLAKES = dots(41, 36);
const LOVE_SPARKS = dots(51, 30);
const FAMILY_STARS = dots(61, 44, 0, 220);

/* ───────────────────────── Cute Friends ───────────────────────── */

export function Cute({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eaf6fd" />
          <stop offset="1" stopColor="#b7dbf2" />
        </linearGradient>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}sky)`} />
      {CUTE_FLAKES.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#fff" />
      ))}
      <text x="180" y="98" textAnchor="middle" fontSize="58" fill="#1d4e74" style={SCRIPT}>
        Merry
      </text>
      <text x="180" y="152" textAnchor="middle" fontSize="62" fill="#e0475f" style={SCRIPT}>
        Christmas
      </text>
      <path d="M0 400 Q 180 360 360 400 L360 500 L0 500Z" fill="#ffffff" />

      {/* snowman */}
      <g>
        <ellipse cx="122" cy="456" rx="64" ry="10" fill="#9cc6e3" opacity="0.5" />
        <circle cx="122" cy="392" r="62" fill="#ffffff" stroke="#d6e8f5" strokeWidth="2" />
        <circle cx="122" cy="300" r="44" fill="#ffffff" stroke="#d6e8f5" strokeWidth="2" />
        <circle cx="122" cy="372" r="5" fill="#2b3a4a" />
        <circle cx="122" cy="400" r="5" fill="#2b3a4a" />
        <circle cx="108" cy="294" r="5" fill="#2b3a4a" />
        <circle cx="136" cy="294" r="5" fill="#2b3a4a" />
        <circle cx="106.5" cy="292.5" r="1.6" fill="#fff" />
        <circle cx="134.5" cy="292.5" r="1.6" fill="#fff" />
        <path d="M122 304 L150 312 L122 314Z" fill="#ff8a3d" />
        <circle cx="98" cy="310" r="7" fill="#ffb3c1" opacity="0.8" />
        <circle cx="146" cy="310" r="7" fill="#ffb3c1" opacity="0.8" />
        <path d="M110 322 Q122 330 134 322" stroke="#2b3a4a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        {/* scarf */}
        <path d="M82 336 Q122 352 162 336 L162 350 Q122 366 82 350Z" fill="#e0475f" />
        <path d="M140 348 L150 392 L132 392 L128 352Z" fill="#c93a51" />
        <path d="M134 386 L134 396 M140 386 L140 396 M146 386 L146 396" stroke="#fff" strokeWidth="2" />
        {/* beanie */}
        <path d="M84 280 Q86 236 122 234 Q158 236 160 280Z" fill="#2a9467" />
        <rect x="80" y="270" width="84" height="14" rx="7" fill="#ffffff" />
        <circle cx="122" cy="230" r="11" fill="#ffffff" />
        {/* stick arm */}
        <path d="M66 378 L34 344 M44 354 L34 358 M44 354 L42 342" stroke="#7a4d2b" strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* penguin */}
      <g>
        <ellipse cx="262" cy="458" rx="44" ry="8" fill="#9cc6e3" opacity="0.5" />
        <ellipse cx="262" cy="384" rx="46" ry="66" fill="#23364d" />
        <ellipse cx="262" cy="396" rx="32" ry="50" fill="#ffffff" />
        <circle cx="262" cy="334" r="34" fill="#23364d" />
        <ellipse cx="262" cy="344" rx="24" ry="20" fill="#ffffff" />
        <circle cx="252" cy="336" r="4.5" fill="#23364d" />
        <circle cx="272" cy="336" r="4.5" fill="#23364d" />
        <circle cx="251" cy="334.5" r="1.5" fill="#fff" />
        <circle cx="271" cy="334.5" r="1.5" fill="#fff" />
        <path d="M255 345 L269 345 L262 354Z" fill="#ff9d3d" />
        <circle cx="244" cy="350" r="5" fill="#ffb3c1" opacity="0.85" />
        <circle cx="280" cy="350" r="5" fill="#ffb3c1" opacity="0.85" />
        {/* waving flipper */}
        <path d="M304 370 Q336 336 330 318 Q318 330 300 356Z" fill="#23364d" />
        <path d="M220 372 Q206 400 214 420 Q226 404 230 380Z" fill="#23364d" />
        <ellipse cx="246" cy="450" rx="14" ry="6" fill="#ff9d3d" />
        <ellipse cx="278" cy="450" rx="14" ry="6" fill="#ff9d3d" />
        {/* earmuffs */}
        <path d="M232 322 Q262 284 292 322" stroke="#e0475f" strokeWidth="5" fill="none" />
        <circle cx="230" cy="328" r="10" fill="#e0475f" />
        <circle cx="294" cy="328" r="10" fill="#e0475f" />
      </g>
      <path d={sparkle(208, 236, 9)} fill="#f3c96b" />
      <path d={sparkle(52, 214, 6)} fill="#f3c96b" />
      <path d={sparkle(318, 236, 6)} fill="#f3c96b" />
      <text x="180" y="486" textAnchor="middle" fontSize="8.5" letterSpacing="3.5" fill="#6d97b8" style={MONO}>
        BEST FRIENDS · 2026
      </text>
    </>
  );
}

/* ───────────────────────── Santa Claus ───────────────────────── */

export function Santa({ id }: { id: string }) {
  const beard = Array.from({ length: 9 }, (_, i) => {
    const a = (Math.PI * (18 + i * 18)) / 180;
    return { x: rd(180 + Math.cos(a) * 66), y: rd(268 + Math.sin(a) * 66) };
  });
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#d6334f" />
          <stop offset="0.6" stopColor="#a3172f" />
          <stop offset="1" stopColor="#5e0b1f" />
        </radialGradient>
        <Foil id={`${id}foil`} />
        <linearGradient id={`${id}hat`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#e8384f" />
          <stop offset="1" stopColor="#9e1530" />
        </linearGradient>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      {SANTA_FLAKES.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={f.r} fill="#fff" opacity="0.55" />
      ))}
      <circle cx="180" cy="262" r="120" fill="#ffd9a8" opacity="0.12" />
      <text x="180" y="82" textAnchor="middle" fontSize="32" fontStyle="italic" fill="#fff6e6" style={SERIF}>
        Ho ho ho!
      </text>

      {/* hat */}
      <path d="M112 236 C 112 170 160 120 236 118 C 262 118 268 140 262 150 C 236 150 230 180 248 236Z" fill={`url(#${id}hat)`} />
      <circle cx="262" cy="136" r="17" fill="#ffffff" />
      {/* face */}
      <circle cx="180" cy="258" r="60" fill="#f7c9a3" />
      <rect x="102" y="216" width="156" height="30" rx="15" fill="#ffffff" />
      {/* beard */}
      {beard.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r="28" fill="#ffffff" />
      ))}
      <ellipse cx="180" cy="318" rx="62" ry="58" fill="#ffffff" />
      <path d="M140 262 Q180 288 220 262 L220 286 Q180 300 140 286Z" fill="#ffffff" />
      {/* eyes, brows, cheeks, nose, moustache */}
      <path d="M150 256 Q158 248 166 256" stroke="#3b2417" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M194 256 Q202 248 210 256" stroke="#3b2417" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="156" cy="244" rx="12" ry="5" fill="#ffffff" />
      <ellipse cx="204" cy="244" rx="12" ry="5" fill="#ffffff" />
      <circle cx="144" cy="270" r="10" fill="#ff9aa8" opacity="0.6" />
      <circle cx="216" cy="270" r="10" fill="#ff9aa8" opacity="0.6" />
      <ellipse cx="161" cy="285" rx="22" ry="12" fill="#ffffff" transform="rotate(12 161 285)" />
      <ellipse cx="199" cy="285" rx="22" ry="12" fill="#ffffff" transform="rotate(-12 199 285)" />
      <circle cx="180" cy="274" r="9.5" fill="#ef8f8f" />
      <circle cx="177" cy="271" r="2.6" fill="#fff" opacity="0.7" />
      <path d="M170 304 Q180 312 190 304" stroke="#c94a5a" strokeWidth="3" fill="none" strokeLinecap="round" />

      <text x="180" y="438" textAnchor="middle" fontSize="60" fill={`url(#${id}foil)`} style={SCRIPT}>
        Merry Christmas
      </text>
      <text x="180" y="472" textAnchor="middle" fontSize="8.5" letterSpacing="3.5" fill="#ffd9a8" opacity="0.8" style={MONO}>
        STRAIGHT FROM THE NORTH POLE
      </text>
    </>
  );
}

/* ───────────────────────── Reindeer ───────────────────────── */

export function Reindeer({ id }: { id: string }) {
  const antler = "M0 0 C -6 -30 -20 -52 -44 -70 M -12 -34 C -26 -38 -36 -48 -40 -58 M -24 -54 C -26 -66 -22 -78 -16 -86 M -6 -18 C -18 -18 -26 -24 -30 -32";
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#fbf2e2" />
          <stop offset="1" stopColor="#e6d1ab" />
        </radialGradient>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      <rect x="16" y="16" width="328" height="468" rx="10" fill="none" stroke="#b3344f" strokeWidth="1" opacity="0.5" strokeDasharray="2 5" />
      <text x="180" y="78" textAnchor="middle" fontSize="28" fontStyle="italic" fill="#6b4428" style={SERIF}>
        Oh deer, it&apos;s
      </text>
      {/* antlers */}
      <g stroke="#7a4d2b" strokeWidth="9" strokeLinecap="round" fill="none">
        <path d={antler} transform="translate(148 200)" />
        <path d={antler} transform="translate(212 200) scale(-1 1)" />
      </g>
      {/* ears */}
      <ellipse cx="112" cy="232" rx="30" ry="13" fill="#8a5a36" transform="rotate(-25 112 232)" />
      <ellipse cx="114" cy="232" rx="18" ry="6" fill="#f0b5a7" transform="rotate(-25 114 232)" />
      <ellipse cx="248" cy="232" rx="30" ry="13" fill="#8a5a36" transform="rotate(25 248 232)" />
      <ellipse cx="246" cy="232" rx="18" ry="6" fill="#f0b5a7" transform="rotate(25 246 232)" />
      {/* head */}
      <ellipse cx="180" cy="270" rx="64" ry="72" fill="#9a6a43" />
      <ellipse cx="180" cy="312" rx="42" ry="32" fill="#e3c39a" />
      <circle cx="154" cy="258" r="10" fill="#2b1a10" />
      <circle cx="206" cy="258" r="10" fill="#2b1a10" />
      <circle cx="151" cy="254" r="3.4" fill="#fff" />
      <circle cx="203" cy="254" r="3.4" fill="#fff" />
      <circle cx="136" cy="290" r="11" fill="#f08c9b" opacity="0.55" />
      <circle cx="224" cy="290" r="11" fill="#f08c9b" opacity="0.55" />
      <ellipse cx="180" cy="300" rx="16" ry="11" fill="#3b2417" />
      <ellipse cx="175" cy="296" rx="5" ry="3" fill="#fff" opacity="0.5" />
      <path d="M168 322 Q180 332 192 322" stroke="#3b2417" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* scarf */}
      <path d="M118 332 Q180 362 242 332 L246 354 Q180 386 114 354Z" fill="#b3344f" />
      <path d="M134 342 L130 360 M150 348 L148 368 M166 352 L166 372 M196 352 L196 372 M212 348 L214 368 M228 342 L232 360" stroke="#ffffff" strokeWidth="4" opacity="0.85" />
      <path d="M214 356 L230 410 L210 410 L200 362Z" fill="#9c2a42" />
      <Holly x={180} y={176} s={0.7} leaf="#1f6b4f" berry="#b3344f" />

      <text x="180" y="448" textAnchor="middle" fontSize="60" fill="#b3344f" style={SCRIPT}>
        Christmas!
      </text>
      <text x="180" y="474" textAnchor="middle" fontSize="8.5" letterSpacing="3.5" fill="#8a5a36" style={MONO}>
        SEASON&apos;S GREETINGS
      </text>
    </>
  );
}

/* ───────────────────────── Funny ───────────────────────── */

export function Funny({ id }: { id: string }) {
  const bg = "#fff4de";
  return (
    <>
      <defs>
        <pattern id={`${id}cane`} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="20" height="20" fill="#ffffff" />
          <rect width="10" height="20" fill="#d6334f" />
        </pattern>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}cane)`} />
      <rect x="14" y="14" width="332" height="472" rx="10" fill={bg} />
      {/* speech bubble */}
      <path d="M200 70 h120 a14 14 0 0 1 14 14 v44 a14 14 0 0 1 -14 14 h-82 l-22 20 l4 -20 h-20 a14 14 0 0 1 -14 -14 v-44 a14 14 0 0 1 14 -14z" fill="#ffffff" stroke="#3b2417" strokeWidth="2.5" />
      <text x="260" y="116" textAnchor="middle" fontSize="28" fontStyle="italic" fill="#b3344f" style={SERIF}>
        Oh snap!
      </text>
      {/* gingerbread man */}
      <g>
        <ellipse cx="160" cy="398" rx="78" ry="10" fill="#e8d3ad" />
        <rect x="86" y="218" width="64" height="30" rx="15" fill="#b86b34" transform="rotate(-24 118 233)" />
        <rect x="170" y="218" width="64" height="30" rx="15" fill="#b86b34" transform="rotate(24 202 233)" />
        <rect x="124" y="292" width="30" height="96" rx="15" fill="#b86b34" transform="rotate(10 139 340)" />
        <rect x="166" y="292" width="30" height="96" rx="15" fill="#b86b34" transform="rotate(-10 181 340)" />
        <rect x="126" y="206" width="68" height="110" rx="30" fill="#b86b34" />
        <circle cx="160" cy="172" r="44" fill="#b86b34" />
        {/* bite out of the right leg */}
        <circle cx="200" cy="384" r="15" fill={bg} />
        <circle cx="186" cy="392" r="11" fill={bg} />
        <circle cx="210" cy="368" r="9" fill={bg} />
        {/* icing */}
        <g stroke="#ffffff" strokeWidth="3.4" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d="M92 214 l6 8 l6 -8 l6 8" />
          <path d="M210 222 l6 -8 l6 8 l6 -8" />
          <path d="M118 372 l7 6 l7 -6 l7 6" />
          <path d="M140 196 Q160 210 180 196" />
        </g>
        <circle cx="146" cy="164" r="5" fill="#3b2417" />
        <circle cx="174" cy="164" r="5" fill="#3b2417" />
        <circle cx="144.5" cy="162.5" r="1.6" fill="#fff" />
        <circle cx="172.5" cy="162.5" r="1.6" fill="#fff" />
        <circle cx="134" cy="182" r="7" fill="#ff8a9b" opacity="0.7" />
        <circle cx="186" cy="182" r="7" fill="#ff8a9b" opacity="0.7" />
        <ellipse cx="160" cy="184" rx="7" ry="5" fill="#3b2417" />
        <circle cx="160" cy="236" r="7" fill="#d6334f" />
        <circle cx="160" cy="262" r="7" fill="#1f8a65" />
        <circle cx="160" cy="288" r="7" fill="#d6334f" />
        {/* crumbs */}
        <circle cx="230" cy="396" r="3" fill="#b86b34" />
        <circle cx="244" cy="392" r="2" fill="#b86b34" />
        <circle cx="222" cy="404" r="2.4" fill="#b86b34" />
      </g>
      <text x="180" y="446" textAnchor="middle" fontSize="56" fill="#b3344f" style={SCRIPT}>
        Merry Christmas
      </text>
      <text x="180" y="472" textAnchor="middle" fontSize="8.5" letterSpacing="3" fill="#8a4c22" style={MONO}>
        (PLEASE EAT RESPONSIBLY)
      </text>
    </>
  );
}

/* ───────────────────────── Romantic ───────────────────────── */

export function Romantic({ id }: { id: string }) {
  const heart = (s: number) => `M0 ${8 * s} C ${-26 * s} ${-12 * s} ${-14 * s} ${-36 * s} 0 ${-22 * s} C ${14 * s} ${-36 * s} ${26 * s} ${-12 * s} 0 ${8 * s}Z`;
  const leaves = [
    [-24, 10, -35],
    [24, 10, 35],
    [-34, 32, -55],
    [34, 32, 55],
    [-14, 34, -20],
    [14, 34, 20],
  ];
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="42%" r="75%">
          <stop offset="0" stopColor="#952a4f" />
          <stop offset="0.6" stopColor="#5c1230" />
          <stop offset="1" stopColor="#33081a" />
        </radialGradient>
        <Foil id={`${id}foil`} />
        <linearGradient id={`${id}rose`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#ffb3c1" />
          <stop offset="1" stopColor="#e0475f" />
        </linearGradient>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      {LOVE_SPARKS.map((f, i) => (
        <path key={i} d={sparkle(f.x, f.y, f.r * 2)} fill="#ffd9e1" opacity="0.55" />
      ))}
      {/* mistletoe */}
      <line x1="180" y1="0" x2="180" y2="96" stroke="#f3c96b" strokeWidth="1.2" />
      <g transform="translate(180 104)">
        {leaves.map(([x, y, a], i) => (
          <ellipse key={i} cx={x} cy={y} rx="22" ry="8" fill={i % 2 ? "#4f8a4a" : "#3d7240"} transform={`rotate(${a} ${x} ${y})`} />
        ))}
        {[
          [-6, 22],
          [6, 22],
          [0, 30],
          [-12, 30],
          [12, 30],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="5" fill="#fff6e6" />
        ))}
        <path d="M0 0 C -20 -16 -34 -8 -26 4 C -20 12 -8 8 0 0Z M0 0 C 20 -16 34 -8 26 4 C 20 12 8 8 0 0Z" fill="#d6334f" />
        <circle r="5" fill="#b3203a" />
      </g>
      {/* two hearts */}
      <g transform="translate(160 270) rotate(-10)">
        <path d={heart(3.2)} fill={`url(#${id}rose)`} />
      </g>
      <g transform="translate(206 262) rotate(12)">
        <path d={heart(2.6)} fill="none" stroke={`url(#${id}foil)`} strokeWidth="5" />
      </g>
      <text x="180" y="370" textAnchor="middle" fontSize="24" fontStyle="italic" fill="#ffe4ea" style={SERIF}>
        Under the
      </text>
      <text x="180" y="428" textAnchor="middle" fontSize="66" fill={`url(#${id}foil)`} style={SCRIPT}>
        mistletoe
      </text>
      <text x="180" y="470" textAnchor="middle" fontSize="8.5" letterSpacing="4" fill="#ffb3c1" style={MONO}>
        MERRY CHRISTMAS, LOVE
      </text>
    </>
  );
}

/* ───────────────────────── Family ───────────────────────── */

export function Family({ id }: { id: string }) {
  const stockings = [
    { x: 92, c: "#d6334f" },
    { x: 148, c: "#1f8a65" },
    { x: 204, c: "#d6334f" },
    { x: 260, c: "#1f8a65" },
  ];
  return (
    <>
      <defs>
        <radialGradient id={`${id}bg`} cx="50%" cy="70%" r="80%">
          <stop offset="0" stopColor="#1d5a47" />
          <stop offset="1" stopColor="#082a21" />
        </radialGradient>
        <Foil id={`${id}foil`} />
        <radialGradient id={`${id}fire`} cx="50%" cy="80%" r="60%">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="0.5" stopColor="#ff9a3d" />
          <stop offset="1" stopColor="#d6334f" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="360" height="500" fill={`url(#${id}bg)`} />
      {FAMILY_STARS.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.6} fill="#f3c96b" opacity="0.5" />
      ))}
      <text x="180" y="88" textAnchor="middle" fontSize="28" fontStyle="italic" fill="#f4e6c8" style={SERIF}>
        Home for
      </text>
      <text x="180" y="150" textAnchor="middle" fontSize="70" fill={`url(#${id}foil)`} style={SCRIPT}>
        Christmas
      </text>

      {/* fireplace */}
      <rect x="54" y="244" width="252" height="232" rx="6" fill="#e8dcc6" />
      {Array.from({ length: 6 }, (_, row) =>
        Array.from({ length: 6 }, (_, col) => (
          <rect key={`${row}${col}`} x={58 + col * 42 + (row % 2 ? 21 : 0)} y={262 + row * 36} width="38" height="32" rx="3" fill="#dccdb2" />
        )),
      )}
      <path d="M112 476 L112 360 Q180 316 248 360 L248 476Z" fill="#2a1a12" />
      <ellipse cx="180" cy="444" rx="58" ry="44" fill={`url(#${id}fire)`} />
      <path d="M150 470 C 146 440 166 430 162 404 C 178 420 176 438 184 444 C 186 428 196 420 194 400 C 212 424 214 450 206 470Z" fill="#ffb347" />
      <path d="M166 470 C 164 452 176 446 174 432 C 184 442 186 452 190 456 C 194 448 198 442 198 434 C 206 448 204 462 198 470Z" fill="#ffe08a" />
      <rect x="140" y="466" width="80" height="10" rx="5" fill="#5e3b22" />
      {/* mantel + garland */}
      <rect x="38" y="230" width="284" height="22" rx="4" fill="#6b4428" />
      <path d="M40 250 Q 110 280 180 250 T 320 250" stroke="#1f6b4f" strokeWidth="10" fill="none" strokeLinecap="round" />
      {[70, 110, 150, 210, 250, 290].map((x, i) => (
        <circle key={x} cx={x} cy={i < 3 ? 258 + (i === 1 ? 7 : 0) : 258 + (i === 4 ? 7 : 0)} r="4" fill={i % 2 ? "#f3c96b" : "#ff6f86"} />
      ))}
      {/* candles */}
      {[64, 296].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="196" width="12" height="34" rx="2" fill="#fff6e6" />
          <path d={`M${x} 182 C ${x - 6} 190 ${x - 4} 196 ${x} 196 C ${x + 4} 196 ${x + 6} 190 ${x} 182Z`} fill="#ffcf7a" />
          <circle cx={x} cy="192" r="14" fill="#ffcf7a" opacity="0.25" />
        </g>
      ))}
      {/* stockings */}
      {stockings.map((s) => (
        <g key={s.x}>
          <path d={`M${s.x - 14} 262 L${s.x + 14} 262 L${s.x + 14} 314 Q${s.x + 14} 330 ${s.x - 4} 336 L${s.x - 22} 338 Q${s.x - 34} 336 ${s.x - 30} 324 Q${s.x - 26} 314 ${s.x - 14} 312Z`} fill={s.c} />
          <rect x={s.x - 18} y="254" width="36" height="16" rx="5" fill="#ffffff" />
          <path d={star5(s.x, 296, 6)} fill="#f3c96b" />
        </g>
      ))}
    </>
  );
}
