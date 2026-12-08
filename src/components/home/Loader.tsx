"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { audio } from "@/lib/audio";
import { markSiteReady } from "@/lib/ready";

const MESSAGES = ["Hanging the baubles…", "Wrapping the presents…", "Tuning the sleigh bells…", "Warming up the music box…", "Lighting the star…"];
/** Never keep anyone waiting longer than this, even on a very slow connection. */
const GIVE_UP_MS = 9000;
/** Long enough to enjoy, short enough not to bother anyone. */
const AT_LEAST_MS = 1600;

const subscribe = (cb: () => void) => audio.subscribe(cb);
const useSoundOn = () => useSyncExternalStore(subscribe, () => audio.enabled, () => true);

const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });

/** The tree on the loading screen: one tier lights up for each quarter loaded. */
const TIERS = [
  { d: "M60 16 L84 52 H36 Z", lights: [[52, 42, "#e6475f"], [68, 46, "#f3c96b"]] },
  { d: "M60 34 L94 82 H26 Z", lights: [[42, 74, "#8fd0ff"], [60, 66, "#fff6dc"], [78, 74, "#e6475f"]] },
  { d: "M60 56 L104 114 H16 Z", lights: [[34, 106, "#f3c96b"], [52, 98, "#e6475f"], [70, 100, "#8fd0ff"], [88, 106, "#fff6dc"]] },
  { d: "M60 80 L114 146 H6 Z", lights: [[22, 138, "#fff6dc"], [42, 130, "#8fd0ff"], [62, 134, "#f3c96b"], [82, 128, "#e6475f"], [100, 138, "#8fd0ff"]] },
] as const;

/**
 * The Christmas loading screen on the home page. It waits for the fonts, the
 * page, the music and the picture saver, then asks for one tap to come in.
 * That tap is also what lets phones play the music.
 */
export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [msg, setMsg] = useState(0);
  const [phase, setPhase] = useState<"open" | "leaving" | "gone">("open");
  const soundOn = useSoundOn();
  const button = useRef<HTMLButtonElement>(null);

  // load everything, counting each piece as it arrives
  useEffect(() => {
    document.documentElement.style.overflow = "hidden";
    audio.boot();
    let done = 0;
    const jobs: Promise<unknown>[] = [
      document.fonts?.ready ?? Promise.resolve(),
      pageLoaded(),
      Promise.resolve().then(() => audio.prepare()),
      import("html-to-image"),
      new Promise((r) => setTimeout(r, AT_LEAST_MS)),
    ];
    let live = true;
    const tick = () => live && setProgress(Math.round((++done / jobs.length) * 100));
    jobs.forEach((j) => j.then(tick, tick));
    const giveUp = setTimeout(() => live && setProgress(100), GIVE_UP_MS);
    return () => {
      live = false;
      clearTimeout(giveUp);
    };
  }, []);

  const loaded = progress >= 100;

  useEffect(() => {
    if (loaded) button.current?.focus();
  }, [loaded]);

  useEffect(() => {
    if (loaded) return;
    const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 1100);
    return () => clearInterval(t);
  }, [loaded]);

  const enter = () => {
    // this tap is what lets phones play sound
    audio.unlock();
    if (audio.enabled) audio.play("magic");
    setPhase("leaving");
    document.documentElement.style.overflow = "";
    markSiteReady();
    setTimeout(() => setPhase("gone"), 900);
  };

  if (phase === "gone") return null;
  const lit = Math.floor(progress / 25);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="loader-title"
      data-loader
      className={`fixed inset-0 z-[150] grid place-items-center overflow-hidden bg-[radial-gradient(120%_90%_at_50%_100%,#2a6b4f_0%,#0f3b2f_38%,#082a21_70%,#04170f_100%)] px-6 text-center transition-[opacity,transform] duration-[900ms] ease-out ${phase === "leaving" ? "pointer-events-none scale-[1.04] opacity-0" : ""}`}
    >
      {/* gentle snow */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            className="loader-flake absolute top-[-2vh] rounded-full bg-white"
            style={{
              left: `${(i * 37) % 100}%`,
              width: 3 + (i % 4),
              height: 3 + (i % 4),
              opacity: 0.35 + (i % 5) * 0.12,
              animationDuration: `${7 + (i % 6)}s`,
              animationDelay: `${-((i * 1.3) % 9)}s`,
            }}
          />
        ))}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_40%_at_50%_45%,rgba(255,200,120,0.18),transparent_70%)]" />

      <div className="relative flex w-full max-w-xl flex-col items-center">
        <svg aria-hidden viewBox="0 0 120 170" className="h-[min(34svh,15rem)] w-auto overflow-visible">
          <defs>
            <linearGradient id="ld-tree" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#2f9a6c" />
              <stop offset="1" stopColor="#14563d" />
            </linearGradient>
            <radialGradient id="ld-star">
              <stop offset="0" stopColor="#fff6dc" />
              <stop offset="1" stopColor="#f3c96b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="53" y="146" width="14" height="16" rx="2" fill="#6b4226" />
          {[...TIERS].reverse().map((tier, ri) => {
            const i = TIERS.length - 1 - ri;
            const on = lit > TIERS.length - 1 - i;
            return (
              <g key={i} className="transition-opacity duration-700" style={{ opacity: on ? 1 : 0.28 }}>
                <path d={tier.d} fill={on ? "url(#ld-tree)" : "#0f3b2f"} stroke="#e9c77b" strokeOpacity={on ? 0 : 0.55} strokeWidth="1" strokeLinejoin="round" />
                {on &&
                  tier.lights.map(([x, y, c], k) => (
                    <circle key={k} cx={x} cy={y} r="3.2" fill={c} className="loader-twinkle" style={{ animationDelay: `${(k * 0.37) % 1.2}s` }} />
                  ))}
              </g>
            );
          })}
          <g className={`transition-opacity duration-700 ${progress >= 100 ? "opacity-100" : "opacity-30"}`}>
            {progress >= 100 && <circle cx="60" cy="14" r="22" fill="url(#ld-star)" className="loader-glow" />}
            <path d="M60 2 L63.5 10.5 L72.5 11 L65.5 16.8 L67.8 25.5 L60 20.6 L52.2 25.5 L54.5 16.8 L47.5 11 L56.5 10.5 Z" fill="#f3c96b" />
          </g>
        </svg>

        <p className="eyebrow mt-6 text-[0.65rem] text-gold">✦ Christmas 2026 ✦</p>
        <h2 id="loader-title" className="mt-2 font-script text-[clamp(3rem,13vw,4.4rem)] leading-[1.1] text-gold-gradient">
          Merry Christmas!
        </h2>

        <div className="mt-6 h-[7.5rem] w-full">
          {!loaded ? (
            <div role="status" aria-live="polite">
              <p className="font-display text-lg italic text-champagne/85">{MESSAGES[msg]}</p>
              <div className="mx-auto mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-white/10" aria-hidden>
                <div className="h-full rounded-full bg-gradient-to-r from-[#e9c77b] to-[#f3c96b] shadow-[0_0_12px_rgba(243,201,107,0.7)] transition-[width] duration-500 ease-out" style={{ width: `${Math.max(6, progress)}%` }} />
              </div>
              <p className="mt-2 font-mono text-[0.65rem] tabular-nums tracking-[0.2em] text-champagne/50">{progress}%</p>
            </div>
          ) : (
            <div className="loader-in">
              <button ref={button} type="button" onClick={enter} className="btn-glow !px-7 !py-4 text-base">
                <span aria-hidden>🎁</span> Open the Christmas magic
              </button>
              <p className="mt-3 text-xs text-champagne/65">
                {soundOn ? (
                  <>
                    <span aria-hidden>🎵</span> Music starts when you open it · turn your volume up
                  </>
                ) : (
                  <>Sound is off · you can switch it on at the top</>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
