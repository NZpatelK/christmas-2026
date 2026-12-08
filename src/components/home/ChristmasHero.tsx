"use client";

import { useRef } from "react";
import { ArrowDown, Gift } from "lucide-react";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { FairyLights } from "@/components/scene/Backdrop";
import { ChristmasTree, HangingBaubles } from "./ChristmasDecorations";
import ClosingSign from "@/components/season/ClosingSign";
import { onSiteReady } from "@/lib/ready";

/** The welcome: Merry Christmas, a glowing tree, fairy lights and baubles to jingle. */
export default function ChristmasHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = prefersReducedMotion();
      const title = SplitText.create(q("[data-hero-title] [data-split]"), { type: "chars", charsClass: "char inline-block" });
      // the entrance waits until the visitor has opened the site from the loading screen
      const intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
      intro
        .from(q("[data-eyebrow]"), { y: 20, autoAlpha: 0, duration: 1 }, 0.2)
        .from(title.chars, { yPercent: 110, rotate: 8, autoAlpha: 0, stagger: 0.035, duration: reduced ? 0.01 : 1.2 }, 0.3)
        .from(q("[data-hero-script]"), { y: 40, scale: 0.9, autoAlpha: 0, filter: "blur(10px)", duration: 1.6 }, 0.75)
        .from(q("[data-hero-copy] > *"), { y: 24, autoAlpha: 0, stagger: 0.12, duration: 1 }, 1.1)
        .from(q("[data-tree]"), { y: 80, scale: 0.85, autoAlpha: 0, transformOrigin: "50% 100%", duration: reduced ? 0.01 : 1.8, ease: "back.out(1.2)" }, 0.4)
        .from(q("[data-hang]"), { yPercent: -100, autoAlpha: 0, stagger: 0.12, duration: 1.4, ease: "elastic.out(1, 0.5)" }, 0.8);
      return onSiteReady(() => intro.play());
    },
    { scope: root },
  );

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });

  return (
    <section ref={root} id="home" aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden bg-[radial-gradient(120%_90%_at_70%_100%,#2a6b4f_0%,#0f3b2f_38%,#082a21_70%,#04170f_100%)]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_72%_60%,rgba(255,200,120,0.22),transparent_70%)]" />
      <FairyLights className="absolute inset-x-0 top-[3.6rem] z-[1] w-full md:top-[4.1rem]" />
      <HangingBaubles />

      <div className="relative z-[3] mx-auto grid min-h-[100svh] max-w-7xl grid-rows-[1fr_auto] items-center gap-4 px-6 pb-6 pt-36 md:grid-cols-[1.1fr_0.9fr] md:grid-rows-1 md:px-10 md:pb-0 md:pt-44">
        <div data-hero-copy-wrap className="text-center md:pb-[clamp(5rem,10vw,9.5rem)] md:text-left">
          <p data-eyebrow className="eyebrow text-[0.65rem] text-gold">
            ✦ Christmas 2026 ✦
          </p>
          <h1 id="hero-title" data-hero-title className="mt-4 leading-[0.9]">
            <span data-split className="block font-display text-[clamp(3.4rem,9vw,6.8rem)] text-snow">
              Merry
            </span>
            <span data-hero-script className="mt-[0.04em] block pb-[0.15em] md:-mt-[0.12em] font-script text-[clamp(4rem,11vw,8.4rem)] text-gold-gradient">
              Christmas!
            </span>
          </h1>
          <div data-hero-copy className="mx-auto mt-4 max-w-xl md:mx-0">
            <p className="font-display text-[clamp(1.3rem,2.6vw,1.9rem)] italic leading-snug text-champagne">Welcome to a little place filled with Christmas magic.</p>
            <p className="mt-3 text-sm leading-relaxed text-champagne/75 md:text-base">
              Wishing you a wonderful Christmas filled with happiness, love, laughter, and beautiful memories.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3 md:justify-start">
              <button type="button" onClick={() => go("create")} className="btn-glow !px-7 !py-4 text-base">
                <Gift size={18} /> Create a card &amp; gift
              </button>
              <button type="button" onClick={() => go("inspiration")} className="btn-ghost !py-4">
                Feel the magic <ArrowDown size={15} />
              </button>
            </div>
            <ClosingSign />
          </div>
        </div>
        <div className="relative mx-auto mb-[clamp(1rem,3vw,2.6rem)] h-[38svh] w-full max-w-[22rem] md:h-[min(74svh,700px)] md:max-w-none md:self-end">
          <div data-tree className="absolute inset-0">
            <ChristmasTree className="h-full w-full overflow-visible" />
          </div>
        </div>
      </div>
      {/* snowy hills; the front one is the colour of the next section, so the page flows on */}
      <svg aria-hidden viewBox="0 0 1440 220" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 z-[2] h-[clamp(80px,13vw,190px)] w-full">
        <defs>
          <linearGradient id="hill-back" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#dfeaf0" stopOpacity="0.5" />
            <stop offset="1" stopColor="#dfeaf0" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="hill-mid" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#eef3f4" />
            <stop offset="1" stopColor="#f6efe0" />
          </linearGradient>
        </defs>
        <path d="M0 118 C 220 58 430 66 650 104 S 1110 50 1440 92 V220 H0 Z" fill="url(#hill-back)" />
        <path d="M0 160 C 280 104 520 128 820 142 S 1240 98 1440 128 V220 H0 Z" fill="url(#hill-mid)" opacity="0.85" />
        <path d="M0 190 C 380 150 690 186 1010 172 S 1310 156 1440 166 V220 H0 Z" fill="#fbf4e4" />
      </svg>
    </section>
  );
}
