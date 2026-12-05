"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";

/** Public-domain words, plus a few of our own. */
const QUOTES = [
  { text: "I will honour Christmas in my heart, and try to keep it all the year.", by: "Charles Dickens, A Christmas Carol" },
  { text: "Blessed is the season which engages the whole world in a conspiracy of love.", by: "Hamilton Wright Mabie" },
  { text: "Christmas is not a time nor a season, but a state of mind.", by: "Calvin Coolidge" },
  { text: "Christmas is a season for kindling the fire of hospitality in the hall, the genial flame of charity in the heart.", by: "Washington Irving" },
  { text: "Nobody remembers the presents. Everybody remembers who was at the table.", by: "Christmas" },
  { text: "Be the reason someone's Christmas feels a little warmer this year.", by: "Christmas" },
];

const PERIOD = 7000;

/** A slow carousel of Christmas words, on a deep green night. */
export default function ChristmasQuotes() {
  const root = useRef<HTMLElement>(null);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const t = window.setTimeout(() => setI((n) => (n + 1) % QUOTES.length), PERIOD);
    return () => window.clearTimeout(t);
  }, [i, paused]);

  useGSAP(
    () => {
      gsap.fromTo("[data-quote]", { y: 24, autoAlpha: 0, filter: "blur(6px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", duration: 1.1, ease: "expo.out" });
    },
    { scope: root, dependencies: [i] },
  );

  const go = (d: number) => setI((n) => (n + d + QUOTES.length) % QUOTES.length);
  const q = QUOTES[i];

  return (
    <section
      ref={root}
      aria-roledescription="carousel"
      aria-label="Christmas quotes"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate overflow-hidden bg-[radial-gradient(90%_120%_at_50%_0%,#1d5a47_0%,#0b2e24_55%,#05140f_100%)] px-6 py-24 text-center md:py-32"
    >
      <span aria-hidden className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 font-display text-[12rem] leading-none text-gold/10 md:text-[16rem]">
        &ldquo;
      </span>
      <div className="mx-auto flex min-h-[13rem] max-w-3xl flex-col items-center justify-center md:min-h-[15rem]" aria-live="polite">
        <figure key={i} data-quote>
          <blockquote className="font-display text-[clamp(1.6rem,4vw,3rem)] italic leading-tight text-snow">{q.text}</blockquote>
          <figcaption className="eyebrow mt-6 text-[0.6rem] text-gold">— {q.by}</figcaption>
        </figure>
      </div>
      <div className="mt-8 flex items-center justify-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous quote" className="btn-ghost !p-2.5">
          <ChevronLeft size={16} />
        </button>
        <div className="flex gap-2">
          {QUOTES.map((_, n) => (
            <button
              key={n}
              type="button"
              aria-label={`Quote ${n + 1} of ${QUOTES.length}`}
              aria-current={n === i}
              onClick={() => setI(n)}
              className={`h-2 rounded-full transition-all duration-500 ${n === i ? "w-7 bg-gold" : "w-2 bg-champagne/30 hover:bg-champagne/60"}`}
            />
          ))}
        </div>
        <button type="button" onClick={() => go(1)} aria-label="Next quote" className="btn-ghost !p-2.5">
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
}
