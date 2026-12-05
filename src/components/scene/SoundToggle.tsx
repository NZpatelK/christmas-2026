"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Music, Volume2, VolumeX } from "lucide-react";
import { audio } from "@/lib/audio";
import { MUSIC_IDS, type MusicId } from "@/lib/cards";
import { MUSIC_INFO } from "@/lib/music";

const subscribe = (cb: () => void) => audio.subscribe(cb);
/** Server render and first paint assume "on", the default, so nothing flickers. */
const useAudioKey = () => useSyncExternalStore(subscribe, () => audio.key, () => "101:lullaby");

/** Sound is on by default (it starts on the first tap); this switches it off and remembers. */
export default function SoundToggle() {
  const key = useAudioKey();
  const on = key[2] === "1";
  useEffect(() => audio.boot(), []);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? "Turn sound off" : "Turn sound on"}
      onClick={() => {
        audio.setEnabled(!on);
        if (!on) audio.play("sparkle");
      }}
      className="btn-ghost !px-3.5 !py-2.5"
    >
      {on ? <Volume2 size={15} /> : <VolumeX size={15} />}
      <span className="hidden text-xs sm:inline">{on ? "Sound on" : "Sound off"}</span>
    </button>
  );
}

/** Pick the background song. Choosing one also turns sound on. */
export function MusicMenu() {
  const key = useAudioKey();
  const current = key.split(":")[1] as MusicId;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  const choose = (id: MusicId) => {
    audio.setTrack(id);
    if (!audio.enabled) audio.setEnabled(true);
    audio.play("click");
    setOpen(false);
  };

  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`Music: ${MUSIC_INFO[current]?.label ?? ""}. Change song`} onClick={() => setOpen((o) => !o)} className="btn-ghost !px-3.5 !py-2.5">
        <Music size={15} />
        <span className="hidden max-w-[9rem] truncate text-xs lg:inline">{MUSIC_INFO[current]?.label}</span>
      </button>
      {open && (
        <div role="menu" aria-label="Choose a song" className="absolute right-0 top-[calc(100%+0.5rem)] z-[80] w-72 overflow-hidden rounded-2xl border border-champagne/15 bg-[#0b2e24]/95 p-1.5 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          {MUSIC_IDS.map((id) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={id === current}
              onClick={() => choose(id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${id === current ? "bg-gold/15" : "hover:bg-white/5"}`}
            >
              <span className="text-xl" aria-hidden>
                {MUSIC_INFO[id].icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm text-snow">{MUSIC_INFO[id].label}</span>
                <span className="block text-xs text-champagne/55">{MUSIC_INFO[id].blurb}</span>
              </span>
              {id === current && <Check size={15} className="text-gold" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
