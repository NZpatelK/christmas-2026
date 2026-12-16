"use client";

import { useSyncExternalStore } from "react";
import { CLOSES_AT, COUNTDOWN_FROM } from "@/lib/cards";

const subscribe = (cb: () => void) => {
  const t = setInterval(cb, 1000);
  return () => clearInterval(t);
};
// rounded to the second so the snapshot stays stable between ticks
const now = () => Math.floor(Date.now() / 1000) * 1000;
/** The current second, in the browser only (null while rendering on the server). */
const useNow = () => useSyncExternalStore(subscribe, now, () => null);

const pad = (n: number) => String(n).padStart(2, "0");

/** Days, hours, minutes and seconds until the site closes. */
function Countdown({ ms }: { ms: number }) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const parts = [
    [Math.floor(s / 86400), "days"],
    [Math.floor((s % 86400) / 3600), "hours"],
    [Math.floor((s % 3600) / 60), "mins"],
    [s % 60, "secs"],
  ] as const;
  return (
    <div role="timer" aria-label={`${parts[0][0]} days, ${parts[1][0]} hours and ${parts[2][0]} minutes until we close`} className="mt-4 flex justify-center gap-2 sm:gap-2.5" data-countdown>
      {parts.map(([v, label]) => (
        <div key={label} className="w-[3.6rem] rounded-2xl bg-[#2b2320] px-1 pb-1.5 pt-2 text-center text-[#fff3cf] shadow-[inset_0_-3px_0_rgba(0,0,0,0.35)] sm:w-16">
          <p className="font-display text-[1.7rem] leading-none tabular-nums sm:text-3xl">{pad(v)}</p>
          <p className="mt-1 font-mono text-[0.5rem] uppercase tracking-[0.2em] text-[#fff3cf]/60">{label}</p>
        </div>
      ))}
    </div>
  );
}

/**
 * The sign in the hero: a notice from Santa's Post Office. Before the
 * countdown starts it's a gentle "open for Christmas only"; from then on it's
 * the last post call, with an apology for closing early (tonight instead of
 * 31 December) and a live countdown to midnight, NZ time.
 */
export default function ClosingSign() {
  const t = useNow();
  const countdown = t !== null && t >= COUNTDOWN_FROM;
  return (
    <aside id="closing" aria-labelledby="closing-title" className="relative mx-auto mt-14 w-full max-w-[26rem] scroll-mt-24 md:mx-0">
      <div className="relative rounded-[24px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] px-5 pb-6 pt-7 text-center text-[#2b2320] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.85)] sm:px-7">
        {/* the nail and the strings it hangs from, joined to the pins on the sign */}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute bottom-[calc(100%-0.3rem)] left-[22%] h-[2.55rem] w-[56%] overflow-visible">
          <path d="M0 100 L50 0 L100 100" fill="none" stroke="#e9c77b" strokeOpacity="0.75" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
        </svg>
        <span aria-hidden className="absolute left-1/2 top-[-2.6rem] h-3 w-3 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e] shadow-[0_0_14px_rgba(243,201,107,0.6)]" />
        <span aria-hidden className="absolute left-[22%] top-1 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
        <span aria-hidden className="absolute left-[78%] top-1 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
        <div aria-hidden className="pointer-events-none absolute inset-[0.5rem] rounded-[18px] border border-[#d9c49a]/80" />
        <div className="relative">
          {countdown ? (
            <>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#b3344f] px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.25em] text-white">
                <span aria-hidden>🔔</span> Last post call!
              </p>
              <h2 id="closing-title" className="mt-3 font-display text-[1.8rem] leading-[1.1]">
                Santa&apos;s Post Office closes <em className="text-[#b3344f]">tonight</em> <span aria-hidden>🎅</span>
              </h2>
              <div className="mx-auto mt-3 max-w-[21rem] rounded-2xl border border-[#b3344f]/30 bg-[#b3344f]/[0.07] px-4 py-3 text-left" data-apology>
                <p className="font-display text-base leading-snug text-[#b3344f]">
                  <span aria-hidden>🙏</span> We&apos;re so sorry!
                </p>
                <p className="mt-1 text-pretty text-[0.8rem] leading-relaxed text-[#2b2320]/80">
                  We planned to stay open until 31 December, but we have to close early: <strong>tonight at midnight (NZ time)</strong>. Every card and
                  reply will be wiped by tomorrow, so please save yours as a picture today.
                </p>
              </div>
              <p className="mt-4 font-mono text-[0.55rem] uppercase tracking-[0.3em] text-[#2b2320]/55">Until the doors close</p>
              <Countdown ms={CLOSES_AT - t} />
              <p className="mt-4 text-[0.8rem] leading-snug text-[#2b2320]/80">
                <span className="font-script text-2xl text-[#1f6b4f]">Ho ho ho, thank you</span>
                <br />
                for sending so much Christmas cheer 💛
              </p>
              <p className="mt-1 font-hand text-lg text-[#b3344f]">Santa &amp; the elves</p>
            </>
          ) : (
            <>
              <p className="text-balance font-mono text-[0.58rem] uppercase leading-relaxed tracking-[0.2em] text-[#b3344f] sm:tracking-[0.25em]"><span aria-hidden>✉️</span> A notice from Santa&apos;s Post Office</p>
              <h2 id="closing-title" className="mt-2 font-display text-[1.7rem] leading-[1.1]">
                Open for Christmas only <span aria-hidden>🎅</span>
              </h2>
              <p className="mx-auto mt-2 max-w-[21rem] text-pretty text-[0.8rem] leading-relaxed text-[#2b2320]/75">
                The elves are sorting cards day and night! Santa&apos;s Post Office closes its doors at midnight tonight (NZ time), when every card
                and reply is tucked away for good, so save your favourites as a picture.
              </p>
              <p className="mt-3 text-balance text-[0.8rem] text-[#2b2320]/80">
                <span className="font-script text-2xl text-[#1f6b4f]">Thank you</span> for keeping the elves busy 💛
              </p>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
