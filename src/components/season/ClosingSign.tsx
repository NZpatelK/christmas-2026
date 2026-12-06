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
 * The sign in the hero: a notice from Santa's Post Office. Until 26 December
 * it's a gentle "open for Christmas only"; from then on it's the last post
 * call, with a live countdown to midnight on 31 December (NZ time).
 */
export default function ClosingSign() {
  const t = useNow();
  const countdown = t !== null && t >= COUNTDOWN_FROM;
  return (
    <aside id="closing" aria-labelledby="closing-title" className="relative mx-auto mt-7 w-full max-w-[26rem] scroll-mt-24 md:mx-0">
      {/* the strings it hangs from */}
      <div aria-hidden className="mx-auto flex w-[62%] justify-between">
        <span className="h-5 w-px bg-gold/60" />
        <span className="h-5 w-px bg-gold/60" />
      </div>
      <div className="relative rounded-[24px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] px-5 pb-6 pt-6 text-center text-[#2b2320] shadow-[0_30px_70px_-30px_rgba(0,0,0,0.85)] sm:px-7">
        <div aria-hidden className="pointer-events-none absolute inset-[0.5rem] rounded-[18px] border border-[#d9c49a]/80" />
        <span aria-hidden className="absolute left-[19%] top-[-0.3rem] h-2.5 w-2.5 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
        <span aria-hidden className="absolute right-[19%] top-[-0.3rem] h-2.5 w-2.5 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
        <div className="relative">
          {countdown ? (
            <>
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#b3344f] px-3 py-1 font-mono text-[0.58rem] uppercase tracking-[0.25em] text-white">
                <span aria-hidden>🔔</span> Last post call!
              </p>
              <h2 id="closing-title" className="mt-3 font-display text-[1.8rem] leading-[1.1]">
                Santa&apos;s Post Office is <em className="text-[#b3344f]">closing</em> <span aria-hidden>🎅</span>
              </h2>
              <p className="mx-auto mt-2 max-w-[21rem] text-[0.8rem] leading-relaxed text-[#2b2320]/75">
                The elves are packing the last mail sacks and the reindeer are heading home for a well-earned rest. At midnight on 31 December (NZ time) the
                doors close and every card and reply melts away like snow, so save yours as a picture before the last bell rings.
              </p>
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
              <p className="font-mono text-[0.58rem] uppercase tracking-[0.3em] text-[#b3344f]">✉️ A notice from Santa&apos;s Post Office</p>
              <h2 id="closing-title" className="mt-2 font-display text-[1.7rem] leading-[1.1]">
                Open for Christmas only <span aria-hidden>🎅</span>
              </h2>
              <p className="mx-auto mt-2 max-w-[21rem] text-[0.8rem] leading-relaxed text-[#2b2320]/75">
                The elves are sorting cards day and night! Santa&apos;s Post Office closes its doors at midnight on 31 December (NZ time), when every card
                and reply is tucked away for good, so save your favourites as a picture.
              </p>
              <p className="mt-3 text-[0.8rem] text-[#2b2320]/80">
                <span className="font-script text-2xl text-[#1f6b4f]">Thank you</span> for keeping the elves busy 💛
              </p>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
