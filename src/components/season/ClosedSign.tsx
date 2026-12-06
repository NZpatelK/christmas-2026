import SnowCanvas from "@/components/snow/SnowCanvas";
import { COPYRIGHT } from "@/lib/brand";
import WipeBackstop from "./WipeBackstop";

/** The farewell sign that hangs on the door once Santa's Post Office has closed. */
export default function ClosedSign() {
  return (
    <>
      <main className="relative grid min-h-[100svh] place-items-center overflow-hidden bg-[radial-gradient(120%_85%_at_50%_105%,#1d5a47_0%,#0b2e24_45%,#05140f_100%)] px-5 pb-24 pt-10 text-center">
        <div className="relative z-[2] w-full max-w-xl">
          {/* the nail and the strings the sign hangs from */}
          <div aria-hidden className="relative mx-auto h-20 w-64">
            <span className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#fff3cf] to-[#b8862e] shadow-[0_0_20px_rgba(243,201,107,0.6)]" />
            <span className="absolute left-1/2 top-2 h-[6.2rem] w-px origin-top rotate-[52deg] bg-gold/70" />
            <span className="absolute left-1/2 top-2 h-[6.2rem] w-px origin-top -rotate-[52deg] bg-gold/70" />
          </div>
          <div className="relative animate-[sign-sway_6s_ease-in-out_infinite] rounded-[30px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] px-6 pb-9 pt-10 text-[#2b2320] shadow-[0_40px_90px_-30px_rgba(0,0,0,0.8)] [transform-origin:50%_-5rem] sm:px-12">
            <div aria-hidden className="pointer-events-none absolute inset-[0.6rem] rounded-[24px] border border-[#d9c49a]/80" />
            {/* a "closed" stamp */}
            <p
              aria-hidden
              className="absolute -right-3 top-6 rotate-[14deg] rounded-lg border-[3px] border-[#b3344f] px-3 py-1 font-mono text-sm font-semibold uppercase tracking-[0.3em] text-[#b3344f] opacity-85 sm:-right-5 sm:text-base"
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
            <p className="mt-4 font-script text-[2.4rem] leading-none text-[#1f6b4f] sm:text-5xl">Farewell, and thank you!</p>
            <div className="mx-auto mt-6 max-w-md space-y-3 text-sm leading-relaxed text-[#2b2320]/80">
              <p>
                The last letter has been delivered, the mail sacks are empty and the elves have hung up their hats. The reindeer are fast asleep in the
                stables, and Santa has locked the post office door for another year.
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
