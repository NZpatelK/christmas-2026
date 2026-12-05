"use client";

import { useRef } from "react";
import { ArrowDown, Gift } from "lucide-react";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { FairyLights } from "@/components/scene/Backdrop";
import { ChristmasTree, HangingBaubles } from "./ChristmasDecorations";

/** The welcome: Merry Christmas, a glowing tree, fairy lights and baubles to jingle. */
export default function ChristmasHero() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = prefersReducedMotion();
      const title = SplitText.create(q("[data-hero-title] [data-split]"), { type: "chars", charsClass: "char inline-block" });
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(q("[data-eyebrow]"), { y: 20, autoAlpha: 0, duration: 1 }, 0.2)
        .from(title.chars, { yPercent: 110, rotate: 8, autoAlpha: 0, stagger: 0.035, duration: reduced ? 0.01 : 1.2 }, 0.3)
        .from(q("[data-hero-script]"), { y: 40, scale: 0.9, autoAlpha: 0, filter: "blur(10px)", duration: 1.6 }, 0.75)
        .from(q("[data-hero-copy] > *"), { y: 24, autoAlpha: 0, stagger: 0.12, duration: 1 }, 1.1)
        .from(q("[data-tree]"), { y: 80, scale: 0.85, autoAlpha: 0, transformOrigin: "50% 100%", duration: reduced ? 0.01 : 1.8, ease: "back.out(1.2)" }, 0.4)
        .from(q("[data-hang]"), { yPercent: -100, autoAlpha: 0, stagger: 0.12, duration: 1.4, ease: "elastic.out(1, 0.5)" }, 0.8);
      if (reduced) return;
      gsap.to(q("[data-tree]"), { yPercent: 12, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to(q("[data-hero-copy-wrap]"), { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });

  return (
    <section ref={root} id="home" aria-labelledby="hero-title" className="relative isolate min-h-[100svh] overflow-hidden bg-[radial-gradient(120%_90%_at_70%_100%,#2a6b4f_0%,#0f3b2f_38%,#082a21_70%,#04170f_100%)]">
      <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_50%_at_72%_60%,rgba(255,200,120,0.22),transparent_70%)]" />
      <FairyLights className="absolute inset-x-0 top-0 z-[1] h-[70px] w-full md:h-[120px]" />
      <HangingBaubles />

      <div className="relative z-[3] mx-auto grid min-h-[100svh] max-w-7xl grid-rows-[1fr_auto] items-center gap-4 px-6 pb-6 pt-28 md:grid-cols-[1.1fr_0.9fr] md:grid-rows-1 md:px-10 md:pb-0 md:pt-24">
        <div data-hero-copy-wrap className="text-center md:text-left">
          <p data-eyebrow className="eyebrow text-[0.65rem] text-gold">
            ✦ Christmas 2026 ✦
          </p>
          <h1 id="hero-title" data-hero-title className="mt-4 leading-[0.9]">
            <span data-split className="block font-display text-[clamp(3.4rem,10vw,8rem)] text-snow">
              Merry
            </span>
            <span data-hero-script className="mt-[0.04em] block pb-[0.15em] md:-mt-[0.12em] font-script text-[clamp(4rem,12.5vw,10rem)] text-gold-gradient">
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
          </div>
        </div>
        <div className="relative mx-auto h-[38svh] w-full max-w-[22rem] md:h-[min(78svh,720px)] md:max-w-none">
          <div data-tree className="absolute inset-0">
            <ChristmasTree className="h-full w-full overflow-visible" />
          </div>
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-b from-transparent to-[#04170f]/60" />
    </section>
  );
}
