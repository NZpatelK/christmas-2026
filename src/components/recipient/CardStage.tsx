"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Mail } from "lucide-react";
import { gsap, useGSAP, SplitText } from "@/lib/gsap";
import { fx, PALETTE } from "@/lib/fx";
import { audio } from "@/lib/audio";
import type { CardInput } from "@/lib/cards";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import CardCover from "@/components/card/CardCover";
import { InsideLeft, InsideRight } from "@/components/card/CardInside";
import { Envelope } from "@/components/card/Envelope";
import { poppers } from "./effects";
import { STAGE_H, STAGE_W, useStageFit } from "./useStageFit";

type Phase = "sealed" | "opening" | "card" | "unfolding" | "open";

/**
 * The card arrives in a sealed envelope. Open it: the wax seal cracks, the
 * flap lifts and the card slides out. Tap the card: the cover swings open
 * and the note writes itself in, line by line.
 */
export default function CardStage({ card, onStart, onDone, footer }: { card: CardInput; onStart?: () => void; onDone?: () => void; footer?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const idle = useRef<gsap.core.Timeline | null>(null);
  const [phase, setPhase] = useState<Phase>("sealed");
  const fit = useStageFit(area);

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = prefersReducedMotion();
      gsap.set(q("[data-card-wrap]"), { rotation: -90, scale: 0.62, y: 2, zIndex: 2 });
      gsap
        .timeline({ delay: 0.1 })
        .from(q("[data-float]"), { y: reduced ? 0 : -520, rotation: -16, duration: reduced ? 0.01 : 1.5, ease: "back.out(1.3)" })
        .from(q("[data-glow]"), { autoAlpha: 0, scale: 0.4, duration: 1.6 }, 0.3)
        .from(q("[data-controls] > *"), { autoAlpha: 0, y: 14, stagger: 0.1, duration: 0.8 }, 0.9);
      if (reduced) return;
      gsap.to(q("[data-bob]"), { y: -9, rotation: 1.1, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      idle.current = gsap
        .timeline({ repeat: -1, repeatDelay: 2.6, delay: 2.4 })
        .to(q("[data-nudge]"), { keyframes: { rotation: [0, -3, 3, -2, 2, 0], ease: "none" }, duration: 0.7, transformOrigin: "50% 90%" })
        .to(q("[data-seal-l], [data-seal-r]"), { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 50%" }, 0.1);
      const rx = gsap.quickTo(q("[data-tilt]")[0], "rotationX", { duration: 0.8, ease: "power3" });
      const ry = gsap.quickTo(q("[data-tilt]")[0], "rotationY", { duration: 0.8, ease: "power3" });
      const move = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        rx(-ny * 12);
        ry(nx * 16);
        root.current?.style.setProperty("--gx", `${50 + nx * 120}%`);
        root.current?.style.setProperty("--gy", `${40 + ny * 120}%`);
      };
      window.addEventListener("pointermove", move);
      return () => window.removeEventListener("pointermove", move);
    },
    { scope: root },
  );

  // keep an opened card centred if the phone rotates
  useEffect(() => {
    if (phase !== "open") return;
    gsap.set(root.current!.querySelector("[data-card]"), { x: fit.portrait ? 0 : STAGE_W / 2 });
    // on a phone the opened cover would hang off the left edge, half cut off, so it's tucked away
    gsap.set(root.current!.querySelector("[data-cover]"), { autoAlpha: fit.portrait ? 0 : 1 });
  }, [fit.portrait, phase]);

  // phase-specific UI animates in
  useGSAP(
    () => {
      if (phase === "card" || phase === "open") gsap.from("[data-controls] > *", { autoAlpha: 0, y: 14, stagger: 0.1, duration: 0.7, ease: "expo.out" });
    },
    { scope: root, dependencies: [phase] },
  );

  const centre = (sel: string) => {
    const r = root.current!.querySelector(sel)!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  };

  const open = contextSafe(() => {
    if (phase !== "sealed") return;
    setPhase("opening");
    onStart?.();
    idle.current?.kill();
    const q = gsap.utils.selector(root);
    const cw = q("[data-card-wrap]");
    const k = prefersReducedMotion() ? 0.25 : 1;
    const seal = centre("[data-seal-l]");
    gsap.set(q("[data-nudge]"), { rotation: 0 });
    gsap
      .timeline({ onComplete: () => setPhase("card"), defaults: { overwrite: "auto" } })
      .to(q("[data-seal-l]"), { x: -30, y: 90, rotation: -55, autoAlpha: 0, duration: 0.9 * k, ease: "power2.in" }, 0)
      .to(q("[data-seal-r]"), { x: 30, y: 90, rotation: 55, autoAlpha: 0, duration: 0.9 * k, ease: "power2.in" }, 0)
      .call(() => {
        fx.burst(seal.x, seal.y, { count: 46, shape: ["star", "dot"], colors: [PALETTE.gold, PALETTE.champagne, "#ff8ea1"], speed: [80, 360], gravity: 160 });
        audio.play("pop");
        audio.play("sparkle");
      }, [], 0.05)
      .to(q("[data-flap]"), { rotationX: 180, transformPerspective: 900, transformOrigin: "50% 0%", duration: 0.85 * k, ease: "power2.inOut" }, 0.2)
      .set(q("[data-flap]"), { zIndex: 1 }, 0.2 + 0.42 * k)
      .call(() => audio.play("whoosh"), [], 0.95 * k)
      .to(cw, { y: -236, duration: 1 * k, ease: "power3.inOut" }, 0.95 * k)
      .set(cw, { zIndex: 6 }, 1.95 * k)
      .to(q("[data-wrap-part]"), { y: 460, rotation: 7, autoAlpha: 0, duration: 1.1 * k, ease: "power3.in" }, 1.9 * k)
      .to(cw, { rotation: 0, scale: 1, y: 0, duration: 1.4 * k, ease: "back.out(1.1)" }, 1.95 * k)
      .to(q("[data-glow]"), { scale: 1.15, autoAlpha: 1, duration: 1.4 }, "<")
      .call(() => {
        const c = centre("[data-card]");
        fx.burst(c.x, c.y, { count: 60, shape: ["star", "flake"], colors: [PALETTE.gold, PALETTE.snow, PALETTE.ice], speed: [120, 520], gravity: 40, radius: c.w * 0.35 });
        audio.play("chime", { note: 88 });
      }, [], "-=0.5");
  });

  const unfold = contextSafe(() => {
    if (phase !== "card") return;
    setPhase("unfolding");
    const q = gsap.utils.selector(root);
    const reduced = prefersReducedMotion();
    const d = reduced ? 0.01 : 1.8;
    const lines = SplitText.create(q("[data-msg]"), { type: "lines", linesClass: "pr-[0.15em]" });
    gsap
      .timeline({ onComplete: () => (setPhase("open"), onDone?.()) })
      .to(q("[data-cover]"), { rotationY: -180, duration: d, ease: "power3.inOut" }, 0)
      .to(q("[data-card]"), { x: fit.portrait ? 0 : STAGE_W / 2, duration: d, ease: "power3.inOut" }, 0)
      .to(q("[data-cover]"), { autoAlpha: fit.portrait ? 0 : 1, duration: d * 0.35, ease: "power1.out" }, d * 0.7)
      .to(q("[data-tilt]"), { rotationX: 0, rotationY: 0, duration: 1 }, 0)
      .to(q("[data-glow]"), { scale: 1.6, duration: 1.6 }, 0.3)
      .call(() => {
        const c = centre("[data-inside]");
        fx.burst(c.x, c.y - c.h * 0.2, { count: 80, shape: ["star", "dot"], colors: [PALETTE.gold, PALETTE.champagne, PALETTE.snow], speed: [160, 700], gravity: 120 });
        poppers();
        audio.play("bells");
        audio.play("chime", { note: 93 });
      }, [], d * 0.55)
      .from(q("[data-title], [data-dear]"), { clipPath: "inset(-20% 100% -20% 0)", duration: reduced ? 0.01 : 0.9, stagger: 0.3, ease: "power2.inOut" }, d * 0.6)
      .from(lines.lines, { clipPath: "inset(-20% 100% -20% 0)", duration: reduced ? 0.01 : 0.7, stagger: reduced ? 0 : 0.45, ease: "none" }, d * 0.6 + 0.8)
      .from(q("[data-sign]"), { autoAlpha: 0, y: 12, duration: 0.9 }, ">-0.1")
      .from(q("[data-sticker]"), { scale: 0, rotation: -60, duration: 0.6, stagger: 0.1, ease: "back.out(2.5)" }, ">-0.5");
  });

  return (
    <div ref={root} className="relative flex min-h-0 flex-1 flex-col">
      <div ref={area} className="relative min-h-0 flex-1">
        <div className="absolute left-1/2 top-1/2" style={{ width: STAGE_W, height: STAGE_H, marginLeft: -STAGE_W / 2, marginTop: -STAGE_H / 2, transform: `scale(${fit.s})`, perspective: 1600 }}>
          <div data-float className="absolute inset-0">
            <div data-tilt className="absolute inset-0">
              <div data-bob className="absolute inset-0 text-[16px]">
                <div
                  data-glow
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-1/2 h-[46em] w-[46em] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-60"
                  style={{ background: "radial-gradient(closest-side, rgba(255,214,130,0.42), rgba(255,170,90,0.12) 55%, transparent)" }}
                />
                <div data-nudge className="absolute inset-0">
                  <Envelope template={card.template} to={card.to} from="" />
                  <div data-card-wrap className="absolute inset-0 z-[2]" style={{ perspective: 2400 }}>
                    <div data-card className="relative h-full w-full [transform-style:preserve-3d]">
                      <div data-inside className="absolute inset-0 overflow-hidden rounded-[0.5em] shadow-[0_2em_4em_-1em_rgba(0,0,0,0.6)]">
                        <InsideRight to={card.to} from={card.from} msg={card.message} title={card.title} emojis={card.emojis} />
                      </div>
                      <div data-cover className="absolute inset-0 origin-left [transform-style:preserve-3d]">
                        <div className="absolute inset-0 overflow-hidden rounded-[0.5em] shadow-[0_2em_4em_-1em_rgba(0,0,0,0.7)] [backface-visibility:hidden]">
                          <CardCover template={card.template} />
                          <div aria-hidden className="card-sheen absolute inset-0" />
                          <div aria-hidden className="card-glare absolute inset-0" />
                        </div>
                        <div className="absolute inset-0 overflow-hidden rounded-[0.5em] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                          <InsideLeft template={card.template} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {phase === "sealed" && <button type="button" onClick={open} aria-label="Open the envelope" tabIndex={-1} className="absolute left-[-1em] top-[6em] z-[8] h-[19em] w-[24.5em] cursor-pointer" />}
                {phase === "card" && <button type="button" onClick={unfold} aria-label="Open the card" tabIndex={-1} className="absolute inset-0 z-[8] cursor-pointer rounded-[0.5em]" />}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div data-controls className="relative z-20 flex min-h-[7rem] flex-col items-center justify-start gap-3 px-4 pb-6 pt-2">
        {phase === "sealed" && (
          <>
            <button type="button" onClick={open} className="btn-glow !px-8 !py-4 text-base">
              <Mail size={18} /> Open Your Card
            </button>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-champagne/60">or tap the envelope</p>
          </>
        )}
        {phase === "card" && (
          <>
            <button type="button" onClick={unfold} className="btn-glow !px-8 !py-4 text-base">
              ✨ Open the card
            </button>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-champagne/60">or tap the card</p>
          </>
        )}
        {phase === "open" && footer}
      </div>
    </div>
  );
}
