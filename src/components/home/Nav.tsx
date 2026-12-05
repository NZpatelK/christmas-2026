"use client";

import { useEffect, useState } from "react";
import { Inbox } from "lucide-react";
import SoundToggle, { MusicMenu } from "@/components/scene/SoundToggle";
import { useSentCards } from "@/components/creator/sent";
import SentCards from "@/components/creator/SentCards";

/** Top bar: brand, section links, sound, and the cards you've sent (with replies). */
export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const sent = useSentCards();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const link = "hidden rounded-full px-3 py-2 text-sm text-champagne/80 transition-colors hover:text-gold md:inline-block";
  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[60] transition-all duration-500 ${scrolled ? "bg-[#06231b]/75 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl" : ""}`}>
        <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-10">
          <a href="#home" className="flex items-center gap-2 font-display text-xl italic text-champagne">
            <span className="text-gold">✦</span> Christmas
          </a>
          <div className="flex items-center gap-1 md:gap-2">
            <a href="#inspiration" className={link}>
              The spirit
            </a>
            <a href="#create" className={link}>
              Create a card
            </a>
            {sent.length > 0 && (
              <button type="button" onClick={() => setOpen(true)} className="btn-ghost !px-3.5 !py-2.5">
                <Inbox size={15} /> <span className="hidden sm:inline">My cards</span>
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.65rem] font-semibold text-night">{sent.length}</span>
              </button>
            )}
            <MusicMenu />
            <SoundToggle />
          </div>
        </nav>
      </header>
      {open && <SentCards onClose={() => setOpen(false)} />}
    </>
  );
}
