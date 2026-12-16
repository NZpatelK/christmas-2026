"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Gift, Mail, PenLine, RotateCcw, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { audio } from "@/lib/audio";
import { CLOSING_DAY, type CardInput } from "@/lib/cards";
import KeepsakeButton from "@/components/card/Keepsake";
import FriendlyNote, { noteGhost, notePrimary } from "@/components/FriendlyNote";
import { COPYRIGHT } from "@/lib/brand";
import SoundToggle, { MusicMenu } from "@/components/scene/SoundToggle";
import CardStage from "./CardStage";
import GiftStage from "./GiftStage";
import ReplyToCard from "./ReplyToCard";

type Step = "card" | "gift";

/**
 * What someone sees when they open a shared link: the wrapped surprise as
 * the hero, then the card and the gift one after another, then a reply.
 * Also used by the creator as a live preview (no reply, no navigation).
 */
export default function RecipientExperience({ card, id, cardKey, start, preview = false, onClose }: { card: CardInput; id?: string; cardKey?: string; start: Step; preview?: boolean; onClose?: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const steps: Step[] = !card.gift ? ["card"] : start === "gift" ? ["gift", "card"] : ["card", "gift"];
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const [started, setStarted] = useState(false);
  const [reply, setReply] = useState(false);
  const [note, setNote] = useState(false);
  const noteTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(noteTimer.current), []);
  // once everything is opened, a kind word about keeping it (once per card)
  const finished = () => {
    if (preview || !id) return;
    const k = `noel:noted:${id}`;
    try {
      if (localStorage.getItem(k)) return;
      localStorage.setItem(k, "1");
    } catch {
      /* private mode: show it anyway */
    }
    noteTimer.current = window.setTimeout(() => setNote(true), 2600);
  };
  const step = steps[i];

  // the sender's chosen song (it starts with the first tap, e.g. "Open Your Gift")
  useEffect(() => {
    audio.setTrack(card.music);
  }, [card.music]);
  const next = steps[i + 1];

  useGSAP(
    () => {
      if (!started) gsap.from("[data-head] > *", { y: 22, autoAlpha: 0, stagger: 0.12, duration: 1, ease: "expo.out", delay: 0.15 });
    },
    { scope: root, dependencies: [started, i, run] },
  );

  const go = (n: number) => {
    audio.play("click");
    setStarted(false);
    setI(n);
    setRun((r) => r + 1);
  };

  const footer = (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {next ? (
        <button type="button" onClick={() => go(i + 1)} className="btn-glow !px-7 !py-4 text-base">
          {next === "gift" ? <Gift size={18} /> : <Mail size={18} />} {next === "gift" ? "Open your gift" : "Read your card"}
        </button>
      ) : (
        <>
          <button type="button" onClick={() => (preview ? null : (audio.play("click"), setReply(true)))} disabled={preview} title={preview ? "Replies work once the card is sent" : undefined} className="btn-glow !px-7 !py-4 text-base disabled:opacity-50">
            💌 Send a Reply
          </button>
          <KeepsakeButton card={card} />
          <button type="button" onClick={() => go(0)} className="btn-ghost">
            <RotateCcw size={15} /> Open again
          </button>
          {!preview && (
            <Link href="/#create" className="btn-ghost">
              <PenLine size={15} /> Make your own
            </Link>
          )}
          {!preview && (
            <p className="w-full max-w-md text-center text-[0.7rem] leading-relaxed text-champagne/60">
              This website is only here for Christmas 2026. Every card is deleted on {CLOSING_DAY}, so save yours to keep it.
              <span className="mt-1 block text-champagne/40">{COPYRIGHT}</span>
            </p>
          )}
        </>
      )}
    </div>
  );

  const first = i === 0;
  return (
    <div ref={root} className="relative z-10 flex h-[100svh] flex-col overflow-hidden">
      <header className="relative z-30 flex items-center justify-between gap-3 px-4 pt-4 md:px-8 md:pt-6">
        {preview ? (
          <p className="rounded-full bg-gold/15 px-3 py-1.5 font-mono text-[0.62rem] uppercase tracking-[0.25em] text-gold">Preview</p>
        ) : (
          <Link href="/" className="flex items-center gap-2 font-display text-xl italic text-champagne">
            <span className="text-gold">✦</span> Christmas
          </Link>
        )}
        <div className="flex items-center gap-2">
          <MusicMenu />
          <SoundToggle />
          {onClose && (
            <button type="button" onClick={onClose} aria-label="Close preview" className="btn-ghost !px-3 !py-2.5">
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      <div className={`relative z-20 px-6 pt-6 text-center transition-opacity duration-500 md:pt-10 ${started ? "pointer-events-none opacity-0" : ""}`} aria-hidden={started}>
        <div data-head key={`${i}-${run}`}>
          <p className="eyebrow text-[0.62rem] text-gold/90">{first ? `A Christmas surprise for ${card.to}` : `For ${card.to}`}</p>
          <h1 className="mx-auto mt-2 max-w-3xl font-display text-[clamp(1.7rem,4.6vw,3.2rem)] leading-[1.05] text-snow">
            {first ? (
              <>
                Someone special has sent you <em className="text-gold-gradient">a Christmas surprise!</em>
              </>
            ) : step === "gift" ? (
              <>
                And there&apos;s <em className="text-gold-gradient">a gift</em> for you, too…
              </>
            ) : (
              <>
                There&apos;s <em className="text-gold-gradient">a card</em> to go with it…
              </>
            )}
          </h1>
        </div>
      </div>

      {step === "card" ? (
        <CardStage key={`c${run}`} card={card} onStart={() => setStarted(true)} onDone={next ? undefined : finished} footer={footer} />
      ) : (
        <GiftStage key={`g${run}`} card={card} onStart={() => setStarted(true)} onDone={next ? undefined : finished} footer={footer} />
      )}

      <FriendlyNote
        open={note}
        onClose={() => setNote(false)}
        eyebrow="Before you go"
        title={
          <>
            Keep this moment <em className="text-[#b3344f]">forever</em> 💌
          </>
        }
        actions={
          <>
            <KeepsakeButton card={card} label="Save my card" className={notePrimary} />
            {cardKey && (
              <button
                type="button"
                className={noteGhost}
                onClick={() => {
                  setNote(false);
                  setReply(true);
                }}
              >
                💌 Write a reply
              </button>
            )}
          </>
        }
      >
        <p>
          {card.from ? `${card.from} made` : "Someone made"} this just for you on a Christmas-only website. It&apos;s here for the festive season, and on {CLOSING_DAY}{" "}
          every card is gently cleared away as the site closes at midnight tonight (NZ time).
        </p>
        <p>Save a picture of your card so you can keep it always{card.from ? `, and if you'd like, send ${card.from} a reply before then.` : "."}</p>
      </FriendlyNote>

      {reply && id && cardKey && <ReplyToCard cardId={id} cardKey={cardKey} to={card.to} from={card.from} onClose={() => setReply(false)} />}
    </div>
  );
}
