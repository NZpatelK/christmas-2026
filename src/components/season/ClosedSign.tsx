import SnowCanvas from "@/components/snow/SnowCanvas";
import { COPYRIGHT } from "@/lib/brand";
import WipeBackstop from "./WipeBackstop";

/** The farewell sign that hangs on the door once Santa's Post Office has closed. */
export default function ClosedSign() {
  return (
    <>
      <main className="relative grid min-h-[100svh] place-items-center overflow-hidden bg-[radial-gradient(120%_85%_at_50%_105%,#1d5a47_0%,#0b2e24_45%,#05140f_100%)] px-5 pb-24 pt-10 text-center">
        <div className="relative z-[2] w-full max-w-xl">
          {/* the sign swings from the nail, so the nail and strings live inside the swinging part and stay attached */}
          <div className="relative mt-20 animate-[sign-sway_6s_ease-in-out_infinite] rounded-[30px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] px-6 pb-9 pt-10 text-[#2b2320] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)] [transform-origin:50%_-4.5rem] sm:px-12">
            <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute bottom-[calc(100%-0.35rem)] left-[22%] h-[4.85rem] w-[56%] overflow-visible">
              <path d="M0 100 L50 0 L100 100" fill="none" stroke="#e9c77b" strokeOpacity="0.8" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            </svg>
            <span aria-hidden className="absolute left-1/2 top-[-5rem] h-4 w-4 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e] shadow-[0_0_20px_rgba(243,201,107,0.6)]" />
            <span aria-hidden className="absolute left-[22%] top-1 h-3 w-3 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
            <span aria-hidden className="absolute left-[78%] top-1 h-3 w-3 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e]" />
            <div aria-hidden className="pointer-events-none absolute inset-[0.6rem] rounded-[24px] border border-[#d9c49a]/80" />
            {/* a "closed" stamp, kept on the sign */}
            <p
              aria-hidden
              className="absolute right-4 top-7 rotate-[14deg] rounded-lg border-[3px] border-[#b3344f] px-2.5 py-0.5 font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#b3344f] opacity-85 sm:right-7 sm:top-8 sm:px-3 sm:py-1 sm:text-base sm:tracking-[0.3em]"
            >
              Closed
            </p>
            <p className="text-5xl" aria-hidden>
              🎅📮
            </p>
            <p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.35em] text-[#b3344f]">✦ Christmas 2026 ✦</p>
            <h1 className="mt-3 font-display text-[2.6rem] leading-[1.05] sm:text-6xl">
              Santa&apos;s Post Office
              <br />
              is <em className="text-[#b3344f]">closed</em>
            </h1>
            <p className="mt-4 font-script text-balance text-[2.1rem] leading-[1.05] text-[#1f6b4f] sm:text-5xl">Farewell, and thank you!</p>
            <div className="mx-auto mt-6 max-w-md space-y-3 text-pretty text-sm leading-relaxed text-[#2b2320]/80">
              <p>
                The last letter has been delivered, the mail sacks are empty and the elves have hung up their hats. The reindeer are fast asleep in the
                stables, and Santa has locked the post office door for another year.
              </p>
              <p className="rounded-2xl border border-[#b3344f]/25 bg-[#b3344f]/[0.06] px-4 py-3" data-apology>
                <strong className="text-[#b3344f]">🙏 We&apos;re sorry we closed early.</strong> We meant to stay open until 31 December, but we had to close
                on the night of 17 December instead. Thank you for understanding.
              </p>
              <p>Thank you for every card, every gift and every reply you sent this Christmas. You filled the season with so much love. 💛</p>
              <p>
                As promised, every card and reply has melted away like footprints in fresh snow, so your words stay private forever. If you saved your card as
                a picture, it&apos;s yours to keep.
              </p>
            </div>
            <p className="mt-6 font-hand text-2xl text-[#b3344f]">With love, Santa &amp; the elves</p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1f6b4f]/10 px-4 py-1.5 text-xs font-medium text-[#1f6b4f]">
              🎄 Merry Christmas and a happy, healthy 2027
            </p>
          </div>
          <p className="mt-10 text-[0.7rem] text-champagne/45">{COPYRIGHT}</p>
        </div>
        {/* a snowy drift along the bottom */}
        <svg aria-hidden viewBox="0 0 1440 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 z-[1] h-[clamp(60px,10vw,140px)] w-full">
          <path d="M0 92 C 260 40 520 60 760 84 S 1180 40 1440 76 V160 H0 Z" fill="#dfeaf0" opacity="0.35" />
          <path d="M0 128 C 380 92 700 124 1010 112 S 1320 100 1440 108 V160 H0 Z" fill="#eef3f4" />
        </svg>
      </main>
      <SnowCanvas />
      <WipeBackstop />
    </>
  );
}
