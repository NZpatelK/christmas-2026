"use client";

import { gsap } from "@/lib/gsap";
import { fx, PALETTE } from "@/lib/fx";
import { audio } from "@/lib/audio";
import { rnd, rndPick } from "@/lib/random";
import type { Effect } from "@/lib/cards";

const CONFETTI = [PALETTE.gold, PALETTE.rose, PALETTE.ice, PALETTE.emerald, PALETTE.snow, "#d42a49"];

/** Party poppers from both bottom corners. */
export function poppers() {
  const H = window.innerHeight;
  const W = window.innerWidth;
  const o = { count: 90, shape: "confetti" as const, colors: CONFETTI, speed: [700, 1250] as [number, number], gravity: 650, size: [3, 7] as [number, number], life: [1.8, 2.8] as [number, number], drag: 0.975 };
  fx.burst(0, H, { ...o, angle: [-Math.PI * 0.45, -Math.PI * 0.18] });
  fx.burst(W, H, { ...o, angle: [-Math.PI * 0.82, -Math.PI * 0.55] });
}

/** Little DOM emoji that float up and fade, for hearts or any emoji rain. */
export function floatEmoji(x: number, y: number, list: string[], count = 22) {
  if (fx.reduced) count = Math.min(count, 6);
  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.textContent = rndPick(list);
    el.setAttribute("aria-hidden", "true");
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;z-index:91;pointer-events:none;font-size:${rnd(18, 40)}px;line-height:1;`;
    document.body.appendChild(el);
    gsap
      .timeline({ delay: i * 0.06, onComplete: () => el.remove() })
      .fromTo(el, { xPercent: -50, yPercent: -50, scale: 0.2, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.35, ease: "back.out(2)" })
      .to(el, { x: rnd(-180, 180), y: rnd(-420, -220), rotation: rnd(-40, 40), duration: rnd(2.2, 3.4), ease: "power1.out" }, 0)
      .to(el, { autoAlpha: 0, duration: 0.8 }, ">-0.8");
  }
}

/** The celebration chosen by the sender, centred on (x, y). */
export function celebrate(effect: Effect, x: number, y: number) {
  audio.play("bells");
  switch (effect) {
    case "hearts":
      floatEmoji(x, y, ["❤️", "💕", "💖", "💗"], 26);
      fx.burst(x, y, { count: 40, shape: "dot", colors: [PALETTE.rose, "#ffb3c1", PALETTE.snow], speed: [120, 420], gravity: 60 });
      break;
    case "sparkles":
      [0, 0.35, 0.7].forEach((d, i) =>
        gsap.delayedCall(d, () => {
          fx.burst(x, y, { count: 70 - i * 15, shape: ["star", "dot"], colors: [PALETTE.gold, PALETTE.champagne, "#fff3cf"], speed: [140, 720 - i * 160], gravity: 40, radius: 30 });
          audio.play("sparkle");
        }),
      );
      break;
    case "snow":
      fx.burst(x, y, { count: 140, shape: ["flake", "dot"], colors: [PALETTE.snow, PALETTE.ice, "#ffffff"], speed: [120, 680], gravity: 70, life: [2, 3.4], drag: 0.985, size: [2, 6] });
      break;
    default:
      fx.burst(x, y, { count: 70, shape: ["star", "dot"], colors: [PALETTE.gold, PALETTE.champagne, PALETTE.snow], speed: [160, 700], gravity: 120 });
      poppers();
  }
}
