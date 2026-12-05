"use client";

import { Play, Volume2 } from "lucide-react";
import { useSyncExternalStore } from "react";
import { MUSIC_IDS, type MusicId } from "@/lib/cards";
import { MUSIC_INFO } from "@/lib/music";
import { audio } from "@/lib/audio";

const subscribe = (cb: () => void) => audio.subscribe(cb);

/** The song that plays when they open it. Picking one plays it, so you can hear it. */
export default function MusicPicker({ value, onChange }: { value: MusicId; onChange: (m: MusicId) => void }) {
  const key = useSyncExternalStore(subscribe, () => audio.key, () => "101:lullaby");
  const playing = key[0] === "1" ? key.split(":")[1] : null;

  const pick = (id: MusicId) => {
    onChange(id);
    audio.setTrack(id);
    if (!audio.enabled) audio.setEnabled(true);
    else if (id !== "none") audio.setMusic(true);
  };

  return (
    <fieldset>
      <legend className="text-sm font-medium text-snow">
        🎵 Music <span className="font-normal text-champagne/50">(plays when they open it, and they can turn it off)</span>
      </legend>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {MUSIC_IDS.map((id) => {
          const on = value === id;
          const isPlaying = playing === id && id !== "none";
          return (
            <button
              key={id}
              type="button"
              aria-pressed={on}
              onClick={() => pick(id)}
              className={`flex items-center gap-3 rounded-2xl p-3 text-left transition-all ${on ? "bg-gold/20 ring-2 ring-gold" : "bg-black/20 hover:bg-black/35"}`}
            >
              <span className="text-2xl" aria-hidden>
                {MUSIC_INFO[id].icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-snow">{MUSIC_INFO[id].label}</span>
                <span className="block text-[0.7rem] text-champagne/55">{MUSIC_INFO[id].blurb}</span>
              </span>
              {id !== "none" && (
                <span aria-hidden className={`grid h-7 w-7 shrink-0 place-items-center rounded-full ${isPlaying ? "bg-gold text-night" : "bg-white/10 text-champagne"}`}>
                  {isPlaying ? <Volume2 size={12} /> : <Play size={12} />}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
