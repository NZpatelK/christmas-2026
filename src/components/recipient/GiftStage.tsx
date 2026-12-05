"use client";

import { useRef, useState, type ReactNode } from "react";
import { Gift as GiftIcon } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { fx, PALETTE } from "@/lib/fx";
import { audio } from "@/lib/audio";
import { rndPick } from "@/lib/random";
import { ILLUSTRATED_GIFTS, type CardInput, type GiftItem } from "@/lib/cards";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { Present } from "@/components/card/Present";
import { GiftVisual } from "@/components/gifts/GiftArt";
import { GIFT_INFO } from "@/components/gifts/catalog";
import { celebrate } from "./effects";
import { STAGE_H, STAGE_W, useStageFit } from "./useStageFit";

type Phase = "wrapped" | "opening" | "revealed";

/**
 * A wrapped present. Open it (it may shake first): the bow flies, the lid
 * pops, light pours out and the gift rises up and comes alive, followed by
 * the sender's celebration and, if there is one, a secret note.
 */
export default function GiftStage({ card, onStart, onDone, footer }: { card: CardInput; onStart?: () => void; onDone?: () => void; footer?: ReactNode }) {
  const gift = card.gift!;
  const root = useRef<HTMLDivElement>(null);
  const area = useRef<HTMLDivElement>(null);
  const idle = useRef<gsap.core.Timeline | null>(null);
  const [phase, setPhase] = useState<Phase>("wrapped");
  const [item, setItem] = useState<GiftItem>(gift.item);
  const [note, setNote] = useState(false);
  const fit = useStageFit(area);
  const mystery = gift.item === "mystery";

  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const reduced = prefersReducedMotion();
      gsap.set(q("[data-item]"), { scale: 0.5, y: 76 });
      gsap.set(q("[data-caption] > *, [data-note]"), { autoAlpha: 0 });
      gsap
        .timeline({ delay: 0.1 })
        .from(q("[data-float]"), { y: reduced ? 0 : -520, rotation: 10, duration: reduced ? 0.01 : 1.5, ease: "back.out(1.3)" })
        .from(q("[data-glow]"), { autoAlpha: 0, scale: 0.4, duration: 1.6 }, 0.3)
        .from(q("[data-controls] > *"), { autoAlpha: 0, y: 14, stagger: 0.1, duration: 0.8 }, 0.9);
      if (reduced) return;
      gsap.to(q("[data-bob]"), { y: -9, rotation: -1.1, duration: 2.6, repeat: -1, yoyo: true, ease: "sine.inOut" });
      idle.current = gsap
        .timeline({ repeat: -1, repeatDelay: 2.4, delay: 2.2 })
        .to(q("[data-nudge]"), { keyframes: { rotation: [0, -4, 4, -3, 3, 0], ease: "none" }, duration: 0.7, transformOrigin: "50% 90%" })
        .to(q("[data-bow]"), { scale: 1.12, duration: 0.25, yoyo: true, repeat: 1, ease: "power2.out", transformOrigin: "50% 85%" }, 0.1);
    },
    { scope: root },
  );

  useGSAP(
    () => {
      if (phase === "revealed") gsap.from("[data-controls] > *", { autoAlpha: 0, y: 14, stagger: 0.1, duration: 0.7, ease: "expo.out" });
    },
    { scope: root, dependencies: [phase] },
  );

  const centre = (sel: string) => {
    const r = root.current!.querySelector(sel)!.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  };

  const comeAlive = contextSafe(() => {
    if (prefersReducedMotion()) return;
    const q = gsap.utils.selector(root);
    gsap.to(q("[data-item]"), { y: -44, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut" });
    // SVG parts pivot on the point stored in the attribute (CSS transform-origin is ignored for SVG by GSAP)
    q("[data-item] [data-wave]").forEach((el) => {
      gsap.fromTo(el, { rotation: 0 }, { rotation: -16, svgOrigin: el.getAttribute("data-wave") || "100 100", duration: 0.5, repeat: -1, yoyo: true, ease: "sine.inOut" });
    });
    q("[data-item] [data-blink]").forEach((el) => {
      gsap.to(el, { scaleY: 0.1, svgOrigin: el.getAttribute("data-blink") || "100 80", duration: 0.08, repeat: -1, yoyo: true, repeatDelay: 2.8 });
    });
  });

  const open = contextSafe(() => {
    if (phase !== "wrapped") return;
    setPhase("opening");
    onStart?.();
    idle.current?.kill();
    if (mystery) setItem(rndPick(ILLUSTRATED_GIFTS));
    const q = gsap.utils.selector(root);
    const k = prefersReducedMotion() ? 0.25 : 1;
    const box = centre("[data-lid]");
    gsap.set(q("[data-nudge]"), { rotation: 0 });
    const tl = gsap.timeline({ defaults: { overwrite: "auto" }, onComplete: () => (setPhase("revealed"), comeAlive(), onDone?.()) });
    if (gift.shake && k === 1) {
      tl.call(() => audio.play("shake"), [], 0)
        .to(q("[data-nudge]"), { keyframes: { rotation: [0, -7, 7, -6, 6, -4, 4, 0], x: [0, -6, 6, -5, 5, -3, 3, 0], ease: "none" }, duration: 0.8, transformOrigin: "50% 90%" }, 0)
        .call(() => audio.play("shake"), [], 1.05)
        .to(q("[data-nudge]"), { keyframes: { rotation: [0, -9, 9, -8, 8, -5, 5, 0], y: [0, -14, 0, -10, 0, -6, 0, 0], ease: "none" }, duration: 0.9, transformOrigin: "50% 90%" }, 1.05)
        .addLabel("go", 2.15);
    } else tl.addLabel("go", 0);
    tl.to(q("[data-bow]"), { scale: 1.25, duration: 0.25, ease: "power2.out", transformOrigin: "50% 85%" }, "go")
      .to(q("[data-bow]"), { y: -280, x: 140, rotation: 240, scale: 0.4, autoAlpha: 0, duration: 0.95 * k, ease: "power2.in" }, "go+=0.25")
      .to(q("[data-tag]"), { y: 320, rotation: 50, autoAlpha: 0, duration: 0.9 * k, ease: "power2.in" }, "go+=0.25")
      .to(q("[data-lid]"), { y: -340, x: -160, rotation: -40, autoAlpha: 0, duration: 1.15 * k, ease: "power2.out" }, `go+=${0.55 * k}`)
      .call(() => {
        fx.burst(box.x, box.y, { count: 90, shape: ["star", "dot"], colors: [PALETTE.gold, PALETTE.champagne, PALETTE.snow], speed: [160, 620], gravity: 140, angle: [-Math.PI * 0.95, -Math.PI * 0.05] });
        audio.play("pop");
        audio.play("magic");
      }, [], `go+=${0.6 * k}`)
      .fromTo(q("[data-rays]"), { scale: 0.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.9 * k, ease: "expo.out" }, `go+=${0.6 * k}`)
      .to(q("[data-rays]"), { rotation: 60, duration: 5, ease: "none" }, `go+=${0.6 * k}`)
      .to(q("[data-item]"), { y: -150, scale: 0.9, duration: 1 * k, ease: "power3.out" }, `go+=${0.85 * k}`)
      .set(q("[data-item]"), { zIndex: 6 }, `go+=${1.4 * k}`)
      .to(q("[data-wrap-part]:not([data-rays])"), { y: 460, autoAlpha: 0, duration: 1.05 * k, ease: "power3.in" }, `go+=${1.5 * k}`)
      .to(q("[data-item]"), { y: -30, scale: 1.08, duration: 1.2 * k, ease: "back.out(1.6)" }, `go+=${1.7 * k}`)
      .call(() => {
        const c = centre("[data-item]");
        celebrate(gift.effect, c.x, c.y);
      }, [], `go+=${1.9 * k}`)
      .to(q("[data-rays]"), { autoAlpha: 0.35, duration: 1.2 }, `go+=${2.3 * k}`)
      .fromTo(q("[data-caption] > *"), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, stagger: 0.15, duration: 0.8, ease: "expo.out" }, `go+=${2.3 * k}`);
  });

  const openNote = contextSafe(() => {
    setNote(true);
    audio.play("sparkle");
    gsap.fromTo(root.current!.querySelector("[data-note]"), { scaleY: 0.05, rotation: -6, autoAlpha: 0 }, { scaleY: 1, rotation: -2, autoAlpha: 1, duration: 0.8, ease: "back.out(1.6)", transformOrigin: "50% 0%" });
  });

  const closeNote = contextSafe(() => {
    gsap.to(root.current!.querySelector("[data-note]"), { autoAlpha: 0, scaleY: 0.05, duration: 0.4, ease: "power2.in", onComplete: () => setNote(false) });
  });

  const info = GIFT_INFO[item];
  return (
    <div ref={root} className="relative flex min-h-0 flex-1 flex-col">
      <div ref={area} className="relative min-h-0 flex-1">
        <div className="absolute left-1/2 top-1/2" style={{ width: STAGE_W, height: STAGE_H, marginLeft: -STAGE_W / 2, marginTop: -STAGE_H / 2, transform: `scale(${fit.s})` }}>
          <div data-float className="absolute inset-0">
            <div data-bob className="absolute inset-0 text-[16px]">
              <div
                data-glow
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-1/2 h-[46em] w-[46em] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70"
                style={{ background: "radial-gradient(closest-side, rgba(255,214,130,0.42), rgba(255,170,90,0.12) 55%, transparent)" }}
              />
              <div data-nudge className="absolute inset-0">
                <Present template={card.template} box={gift.box} label={mystery ? `A mystery for ${card.to}` : `For ${card.to}`} mystery={mystery} />
                <div data-item className="absolute left-[5.25em] top-[9.625em] z-[2]">
                  <GiftVisual item={phase === "wrapped" ? gift.item : item} />
                </div>
              </div>
              {phase === "wrapped" && <button type="button" onClick={open} aria-label="Open the present" tabIndex={-1} className="absolute left-0 top-[3em] z-[8] h-[24em] w-[22.5em] cursor-pointer" />}

              {/* caption + secret note */}
              <div data-caption className="absolute inset-x-[-1.5em] top-[22.4em] z-[7] flex flex-col items-center text-center">
                <p className="font-script text-[2.6em] leading-none text-gold-gradient">{mystery ? `It's a ${info.label.toLowerCase()}!` : info.label}</p>
                <p className="mt-[0.4em] max-w-[16.5em] break-words font-display text-[1.25em] italic leading-snug text-champagne">
                  {info.line} <span className="text-gold">— {card.from}</span>
                </p>
                {gift.secret && (
                  <button type="button" onClick={openNote} className={`${note ? "hidden" : "inline-flex"} mt-[1em] items-center gap-[0.5em] rounded-full border border-gold/60 bg-night/50 px-[1.2em] py-[0.6em] text-[0.95em] text-gold backdrop-blur hover:bg-gold/10`}>
                    💌 There&apos;s a secret note inside
                  </button>
                )}
              </div>
              {gift.secret && (
                <div
                  data-note
                  role="note"
                  className={`absolute left-[1.5em] top-[19em] z-[9] w-[19.5em] rounded-[0.6em] bg-[linear-gradient(160deg,#fffaf0,#f1e4c6)] px-[1.6em] py-[1.3em] text-[#2b2320] shadow-[0_1.5em_3em_-0.8em_rgba(0,0,0,0.6)] ${note ? "" : "pointer-events-none"}`}
                >
                  <p className="font-mono text-[0.6em] uppercase tracking-[0.3em] text-[#b3344f]">A secret, just for you</p>
                  <p className="mt-[0.4em] whitespace-pre-line break-words font-hand text-[1.5em] leading-[1.25]">{gift.secret}</p>
                  <button type="button" onClick={closeNote} className="mt-[0.6em] text-[0.8em] text-[#7a2133] underline underline-offset-4">
                    Fold it away
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div data-controls className="relative z-20 flex min-h-[7rem] flex-col items-center justify-start gap-3 px-4 pb-6 pt-2">
        {phase === "wrapped" && (
          <>
            <button type="button" onClick={open} className="btn-glow !px-8 !py-4 text-base">
              <GiftIcon size={18} /> Open Your Gift
            </button>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-champagne/60">{gift.shake ? "careful… it's wriggling" : "or tap the present"}</p>
          </>
        )}
        {phase === "revealed" && footer}
      </div>
    </div>
  );
}
