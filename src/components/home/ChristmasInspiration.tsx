"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

const INTRO =
  "Merry Christmas! May this special season bring you happiness, peace, and countless beautiful memories. I hope you get to enjoy quality time with your family, friends, and loved ones. Take a moment to appreciate the little things, share some laughter, spread kindness, and make memories that last forever.";

/* ── small original illustrations, one per moment (viewBox 120×120) ── */

const Ill = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 120 120" className="h-24 w-24 md:h-28 md:w-28" aria-hidden>
    <circle cx="60" cy="60" r="56" fill="#f3e3bf" />
    {children}
  </svg>
);

const TimeTogether = () => (
  <Ill>
    {/* two mugs, steam curling into a heart */}
    <rect x="26" y="60" width="28" height="30" rx="6" fill="#b3344f" />
    <path d="M54 68 q10 0 10 9 t-10 9" fill="none" stroke="#b3344f" strokeWidth="4" />
    <rect x="66" y="60" width="28" height="30" rx="6" fill="#1f6b4f" />
    <rect x="26" y="60" width="28" height="7" rx="3" fill="#fff" opacity="0.5" />
    <rect x="66" y="60" width="28" height="7" rx="3" fill="#fff" opacity="0.5" />
    <path data-steam d="M60 50 c-8 -8 -14 -2 -10 4 l10 10 l10 -10 c4 -6 -2 -12 -10 -4z" fill="#d6334f" />
    <path data-steam d="M40 54 q-4 -6 0 -12 t0 -12" fill="none" stroke="#8a6d4a" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
    <path data-steam d="M80 54 q4 -6 0 -12 t0 -12" fill="none" stroke="#8a6d4a" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
  </Ill>
);

const Appreciate = () => (
  <Ill>
    {/* a heart-shaped thank-you note */}
    <rect x="30" y="34" width="60" height="50" rx="4" fill="#fffaf0" stroke="#d9c49a" />
    <path d="M30 38 L60 62 L90 38" fill="none" stroke="#d9c49a" strokeWidth="2" />
    <path data-pulse d="M60 96 c-22 -14 -24 -30 -12 -32 c6 -1 10 3 12 7 c2 -4 6 -8 12 -7 c12 2 10 18 -12 32z" fill="#d6334f" />
  </Ill>
);

const Kindness = () => (
  <Ill>
    {/* two hands passing a present */}
    <path d="M16 86 q14 -6 26 -2 l14 4 q6 2 4 7 q-2 4 -8 3 l-10 -2" fill="#e9b48a" />
    <path d="M104 86 q-14 -6 -26 -2 l-14 4 q-6 2 -4 7 q2 4 8 3 l10 -2" fill="#d79a6c" />
    <g data-float>
      <rect x="42" y="44" width="36" height="32" rx="4" fill="#1f6b4f" />
      <rect x="57" y="44" width="6" height="32" fill="#f3c96b" />
      <rect x="42" y="56" width="36" height="6" fill="#f3c96b" />
      <path d="M60 44 c-10 -12 -18 -4 -8 0 M60 44 c10 -12 18 -4 8 0" stroke="#f3c96b" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  </Ill>
);

const Memories = () => (
  <Ill>
    {/* polaroids on a string */}
    <path d="M14 34 Q60 54 106 34" fill="none" stroke="#8a6d4a" strokeWidth="1.5" />
    <g data-swing style={{ transformOrigin: "38px 42px" }}>
      <rect x="22" y="42" width="32" height="38" rx="2" fill="#fff" transform="rotate(-8 38 42)" />
      <rect x="25" y="45" width="26" height="24" fill="#9fc7e8" transform="rotate(-8 38 42)" />
      <circle cx="36" cy="58" r="5" fill="#fff" transform="rotate(-8 38 42)" />
    </g>
    <g data-swing style={{ transformOrigin: "82px 42px" }}>
      <rect x="66" y="42" width="32" height="38" rx="2" fill="#fff" transform="rotate(7 82 42)" />
      <rect x="69" y="45" width="26" height="24" fill="#f2b8a0" transform="rotate(7 82 42)" />
      <path d="M72 66 l8 -10 l6 6 l6 -8 l4 12z" fill="#1f6b4f" transform="rotate(7 82 42)" />
    </g>
    <circle cx="38" cy="42" r="2.5" fill="#b3344f" />
    <circle cx="82" cy="42" r="2.5" fill="#b3344f" />
  </Ill>
);

const Togetherness = () => (
  <Ill>
    {/* a long table under string lights */}
    <path d="M12 30 Q36 42 60 30 T108 30" fill="none" stroke="#8a6d4a" strokeWidth="1.2" />
    {[20, 36, 52, 68, 84, 100].map((x, i) => (
      <circle key={x} data-glow cx={x} cy={i % 2 ? 36 : 33} r="3.5" fill={["#f3c96b", "#d6334f", "#7fb9e0"][i % 3]} />
    ))}
    {[30, 50, 70, 90].map((x, i) => (
      <g key={x}>
        <circle cx={x} cy="64" r="8" fill={["#e9b48a", "#8d5a3b", "#f1c9a5", "#b97a52"][i]} />
        <rect x={x - 10} y="72" width="20" height="18" rx="8" fill={["#b3344f", "#1f6b4f", "#f3c96b", "#3f6fa8"][i]} />
      </g>
    ))}
    <rect x="18" y="84" width="84" height="8" rx="3" fill="#8a5a33" />
  </Ill>
);

const LittleThings = () => (
  <Ill>
    {/* a single snowflake landing on a mitten */}
    <path d="M40 98 l0 -30 q0 -20 20 -20 q20 0 20 20 l0 30z" fill="#b3344f" />
    <path d="M40 64 q-12 -2 -12 10 q0 8 12 8" fill="#b3344f" />
    <rect x="38" y="92" width="44" height="10" rx="3" fill="#fffaf0" />
    <g data-flake>
      {[0, 60, 120].map((a) => (
        <line key={a} x1="60" y1="18" x2="60" y2="42" stroke="#5c8fc2" strokeWidth="2.5" strokeLinecap="round" transform={`rotate(${a} 60 30)`} />
      ))}
      <circle cx="60" cy="30" r="3" fill="#5c8fc2" />
    </g>
  </Ill>
);

const MOMENTS = [
  { Art: TimeTogether, title: "Spend the time", text: "Put the phone face down. The best gift you can give someone is your full attention, over a cup of something warm." },
  { Art: Appreciate, title: "Say the thing", text: "Tell the people you love what they mean to you. Out loud, in a card, in a voice note. They'll keep it longer than you think." },
  { Art: Kindness, title: "Be generous", text: "Kindness costs nothing and travels far. A neighbour, a stranger, the person who's had a hard year. Give a little extra." },
  { Art: Memories, title: "Make memories", text: "The burnt roast, the terrible jumper, the game that got too competitive. Years from now, these are the stories you'll tell." },
  { Art: Togetherness, title: "Pull up a chair", text: "Squeeze one more seat in at the table. Christmas is better crowded, noisy and full of people who feel like home." },
  { Art: LittleThings, title: "Notice the little things", text: "Frost on the window, the smell of oranges and cloves, a song you'd forgotten. Slow down long enough to catch them." },
];

/** "The spirit of Christmas": a heartfelt note, then six small reminders of what matters. */
export default function ChristmasInspiration() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      if (prefersReducedMotion()) return;
      // the note brightens word by word as you read down the page
      const split = SplitText.create(q("[data-intro]"), { type: "words", wordsClass: "inline-block" });
      gsap.fromTo(
        split.words,
        { opacity: 0.14 },
        { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: q("[data-intro]")[0], start: "top 80%", end: "bottom 45%", scrub: 0.6 } },
      );
      gsap.from(q("[data-sign-off]"), { y: 20, autoAlpha: 0, duration: 1.2, scrollTrigger: { trigger: q("[data-sign-off]")[0], start: "top 90%" } });

      q("[data-moment]").forEach((el) => {
        gsap.from(el, { y: 60, autoAlpha: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        gsap.from(el.querySelector("svg"), { scale: 0.6, rotate: -12, duration: 1.3, ease: "elastic.out(1, 0.55)", scrollTrigger: { trigger: el, start: "top 88%" } });
      });

      // idle life inside the illustrations
      gsap.to(q("[data-steam]"), { y: -4, duration: 1.6, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.3 });
      gsap.to(q("[data-pulse]"), { scale: 1.08, transformOrigin: "50% 60%", duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(q("[data-float]"), { y: -5, duration: 1.8, repeat: -1, yoyo: true, ease: "sine.inOut" });
      gsap.to(q("[data-swing]"), { rotate: 5, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut", stagger: 0.6 });
      gsap.to(q("[data-glow]"), { opacity: 0.35, duration: 0.9, repeat: -1, yoyo: true, stagger: { each: 0.2, from: "random" } });
      gsap.fromTo(q("[data-flake]"), { y: -6, rotate: 0 }, { y: 18, rotate: 90, svgOrigin: "60 30", duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut" });

      // floating decorations drift at different speeds
      q("[data-drift]").forEach((el) => {
        const speed = Number(el.dataset.drift);
        gsap.to(el, { yPercent: -speed * 60, rotate: speed * 25, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="inspiration"
      aria-labelledby="inspiration-title"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fbf4e4_0%,#f6ead0_100%)] text-[#2b2320]"
    >
      <div aria-hidden className="absolute inset-x-0 top-0 h-16 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(31,107,79,0.12),transparent)]" />
      {/* floating decorations */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 select-none">
        <span data-drift="1" className="absolute left-[6%] top-[12%] text-5xl opacity-70">❄️</span>
        <span data-drift="2" className="absolute right-[8%] top-[22%] text-4xl opacity-60">✨</span>
        <span data-drift="1.5" className="absolute left-[12%] top-[48%] text-4xl opacity-50">🎄</span>
        <span data-drift="2.5" className="absolute right-[5%] top-[58%] text-5xl opacity-60">🎁</span>
        <span data-drift="1" className="absolute left-[4%] top-[80%] text-4xl opacity-50">⭐</span>
        <span data-drift="2" className="absolute right-[14%] top-[88%] text-3xl opacity-60">❄️</span>
      </div>

      <div className="mx-auto max-w-6xl px-6 py-24 md:px-10 md:py-36">
        <p className="eyebrow text-center text-[0.62rem] !text-[#1f6b4f]">✦ The spirit of Christmas ✦</p>
        <h2 id="inspiration-title" className="mx-auto mt-4 max-w-3xl text-center font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-[1.02]">
          The best gifts are the <em className="text-[#b3344f]">moments we share</em>
        </h2>

        <figure className="mx-auto mt-14 max-w-3xl md:mt-20">
          <blockquote>
            <p data-intro className="text-center font-display text-[clamp(1.35rem,2.8vw,2.1rem)] leading-[1.45]">
              {INTRO}
            </p>
          </blockquote>
          <figcaption data-sign-off className="mt-6 text-center font-script text-4xl text-[#b3344f] md:text-5xl">
            with love, from us to you
          </figcaption>
        </figure>

        <ul className="mt-24 grid gap-x-10 gap-y-14 sm:grid-cols-2 md:mt-32 lg:grid-cols-3">
          {MOMENTS.map(({ Art, title, text }) => (
            <li key={title} data-moment className="flex flex-col items-center text-center">
              <Art />
              <h3 className="mt-5 font-display text-3xl">{title}</h3>
              <p className="mt-2 max-w-xs text-[0.95rem] leading-relaxed text-[#2b2320]/70">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
