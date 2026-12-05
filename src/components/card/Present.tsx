import { useId } from "react";
import type { BoxId, TemplateId } from "@/lib/cards";
import { SCRIPT } from "./art";
import { boxStyle, ribbonGradient } from "./boxes";

/**
 * A wrapped present on the 22.5em × 31.25em stage. The card waits inside,
 * behind the box front (z 3) and under the lid (z 4); light rays (z 1)
 * burst out when the lid flies off.
 */
export function Present({ template, box = "classic", label, mystery = false }: { template: TemplateId; box?: BoxId; label: string; mystery?: boolean }) {
  const b = boxStyle(box, template);
  const bowId = `bow-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ribbon = ribbonGradient(b);
  const QMARK = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='48' height='48'><text x='12' y='30' font-family='Georgia,serif' font-size='22' fill='white' fill-opacity='0.22'>?</text><text x='34' y='46' font-family='Georgia,serif' font-size='14' fill='white' fill-opacity='0.16'>?</text></svg>")`;
  // a mystery box keeps its chosen colours but swaps the pattern for question marks
  const paper = mystery ? { backgroundColor: b.base, backgroundImage: QMARK, backgroundSize: "3em 3em" } : b.paper;
  return (
    <>
      <div
        data-wrap-part
        data-rays
        aria-hidden
        className="absolute left-[-8.75em] top-[-6.4em] z-[1] h-[40em] w-[40em] rounded-full opacity-0"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, rgba(255,226,150,0.55) 0deg 6deg, transparent 6deg 18deg)",
          maskImage: "radial-gradient(circle, #000 8%, transparent 62%)",
          WebkitMaskImage: "radial-gradient(circle, #000 8%, transparent 62%)",
        }}
      />
      <div data-wrap-part aria-hidden className="absolute left-[0.5em] top-[25.8em] h-[2.4em] w-[21.5em] rounded-[50%] bg-black/45 blur-[14px]" />

      {/* box front */}
      <div data-wrap-part className="absolute left-[1.25em] top-[13.625em] z-[3] h-[13em] w-[20em] overflow-hidden rounded-b-[0.5em]" style={paper} aria-hidden>
        <div className="absolute inset-y-0 left-1/2 w-[2.8em] -translate-x-1/2" style={{ background: ribbon }} />
        <div className="absolute inset-x-0 top-0 h-[1.6em] bg-gradient-to-b from-black/35 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/0 via-transparent to-black/30" />
      </div>

      {/* gift tag */}
      <div data-wrap-part data-tag aria-hidden className="absolute left-[2.6em] top-[17.2em] z-[5] origin-top-right -rotate-[10deg]">
        <div className="relative rounded-[0.35em] bg-[#fbf4e3] px-[0.9em] pb-[0.45em] pt-[0.55em] text-[#7a2133] shadow-[0_0.3em_0.8em_rgba(0,0,0,0.35)]">
          <span className="absolute right-[0.4em] top-[0.35em] h-[0.45em] w-[0.45em] rounded-full border border-[#c9a66b]" />
          <span className="block text-[1.5em] leading-none" style={SCRIPT}>
            {label}
          </span>
        </div>
      </div>

      {/* lid */}
      <div data-wrap-part data-lid className="absolute left-[0.45em] top-[9.725em] z-[4] h-[4.2em] w-[21.6em]" aria-hidden>
        <div className="absolute inset-0 overflow-hidden rounded-[0.45em] shadow-[0_0.5em_1em_-0.3em_rgba(0,0,0,0.6)]" style={paper}>
          <div className="absolute inset-y-0 left-1/2 w-[2.8em] -translate-x-1/2" style={{ background: ribbon }} />
          <div className="absolute inset-x-0 top-0 h-[1em] bg-gradient-to-b from-white/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-[0.8em] bg-black/25" />
        </div>
        {/* bow */}
        <svg data-bow viewBox="0 0 120 70" className="absolute left-[4.8em] top-[-6.2em] h-[7em] w-[12em] overflow-visible drop-shadow-[0_4px_6px_rgba(0,0,0,0.35)]">
          <defs>
            <linearGradient id={bowId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={b.ribbon} />
              <stop offset="1" stopColor={b.ribbonDark} />
            </linearGradient>
          </defs>
          <path d="M60 58 C 30 20 2 26 8 48 C 13 64 44 66 60 58Z" fill={`url(#${bowId})`} />
          <path d="M60 58 C 90 20 118 26 112 48 C 107 64 76 66 60 58Z" fill={`url(#${bowId})`} />
          <path d="M60 58 C 40 38 24 38 22 48" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="2" />
          <path d="M60 58 C 80 38 96 38 98 48" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="2" />
          <path d="M14 40 C 20 30 34 30 42 38" fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="2" />
          <ellipse cx="60" cy="58" rx="11" ry="9" fill={b.ribbon} />
          <ellipse cx="57" cy="55" rx="4" ry="2.4" fill="#fff" opacity="0.4" />
        </svg>
      </div>
    </>
  );
}
