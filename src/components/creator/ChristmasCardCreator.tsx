"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, Gift as GiftIcon, Link2, Loader2, PenLine, RotateCcw } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { audio } from "@/lib/audio";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { BOX_IDS, CLOSING_DAY, MUSIC_IDS, TEMPLATE_IDS, validateCard, type CardInput, type Errors } from "@/lib/cards";
import { newCardKey, seal } from "@/lib/crypto";
import { MUSIC_INFO } from "@/lib/music";
import { BOXES } from "@/components/card/boxes";
import { TEMPLATES } from "@/components/card/templates";
import { GIFT_INFO } from "@/components/gifts/catalog";
import { poppers } from "@/components/recipient/effects";
import ChristmasCardTemplates from "./ChristmasCardTemplates";
import CardPersonalisation from "./CardPersonalisation";
import GiftSelector from "./GiftSelector";
import MusicPicker from "./MusicPicker";
import CardPreview, { type PreviewView } from "./CardPreview";
import PreviewModal from "./PreviewModal";
import ShareCard from "./ShareCard";
import { addSent } from "./sent";
import FriendlyNote, { noteGhost, notePrimary } from "@/components/FriendlyNote";

const STEPS = [
  { title: "Design", lead: "Choose a card design" },
  { title: "Message", lead: "Make it personal" },
  { title: "Gift & music", lead: "Add a gift and a song" },
  { title: "Send", lead: "Preview & share" },
];

const BLANK: CardInput = { template: "elegant", to: "", from: "", title: "", message: "", emojis: [], gift: null, music: "lullaby" };
const DRAFT_KEY = "noel:draft";
const DEFAULT_VIEW: PreviewView[] = ["front", "inside", "gift", "inside"];
const STEP_OF: Partial<Record<keyof CardInput | "gift.secret", number>> = { template: 0, to: 1, from: 1, title: 1, message: 1, emojis: 1, gift: 2, "gift.secret": 2 };

type Created = { id: string; path: string; inboxPath: string; snapshot: string };

/** Parse a saved draft defensively: anything odd falls back to the blank card. */
function restore(raw: string | null): CardInput | null {
  if (!raw) return null;
  try {
    const d = JSON.parse(raw) as Partial<CardInput>;
    return {
      template: TEMPLATE_IDS.includes(d.template as never) ? (d.template as CardInput["template"]) : BLANK.template,
      to: typeof d.to === "string" ? d.to : "",
      from: typeof d.from === "string" ? d.from : "",
      title: typeof d.title === "string" ? d.title : "",
      message: typeof d.message === "string" ? d.message : "",
      emojis: Array.isArray(d.emojis) ? d.emojis.filter((e) => typeof e === "string") : [],
      gift:
        d.gift && typeof d.gift === "object" && typeof d.gift.item === "string"
          ? { item: d.gift.item, effect: d.gift.effect ?? "confetti", shake: !!d.gift.shake, secret: d.gift.secret ?? "", box: BOX_IDS.includes(d.gift.box) ? d.gift.box : "classic" }
          : null,
      music: MUSIC_IDS.includes(d.music as never) ? (d.music as CardInput["music"]) : "lullaby",
    };
  } catch {
    return null;
  }
}

/** Create Your Own Christmas Card & Gift: design → message → gift → preview & share. */
export default function ChristmasCardCreator() {
  const root = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hp = useRef<HTMLInputElement>(null);
  const restored = useRef(false);
  const [step, setStep] = useState(0);
  const [card, setCard] = useState<CardInput>(BLANK);
  const [errors, setErrors] = useState<Errors<CardInput>>({});
  const [view, setView] = useState<PreviewView | null>(null);
  const [preview, setPreview] = useState<"card" | "gift" | null>(null);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState(false);
  const [fail, setFail] = useState("");
  const [created, setCreated] = useState<Created | null>(null);

  // bring back an unfinished card from last time
  useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const d = restore(localStorage.getItem(DRAFT_KEY));
        if (d) setCard(d);
      } catch {
        /* storage blocked */
      }
      restored.current = true;
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(card));
    } catch {
      /* storage blocked */
    }
  }, [card]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-create-head] > *", { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: "[data-create-head]", start: "top 85%" } });
      gsap.from("[data-create-body]", { y: 50, autoAlpha: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: "[data-create-body]", start: "top 90%" } });
    },
    { scope: root },
  );
  useGSAP(
    () => {
      if (!prefersReducedMotion()) gsap.from("[data-step-body]", { x: 24, autoAlpha: 0, duration: 0.6, ease: "expo.out" });
    },
    { scope: root, dependencies: [step], revertOnUpdate: true },
  );

  const set = (patch: Partial<CardInput>) => {
    setCard((c) => ({ ...c, ...patch }));
    setErrors((e) => {
      const next = { ...e };
      for (const k of Object.keys(patch)) delete next[k as keyof CardInput];
      if ("gift" in patch) delete next["gift.secret"];
      return next;
    });
  };

  const check = (upTo: number) => {
    const v = validateCard(card);
    if (v.ok) return true;
    const relevant = Object.fromEntries(Object.entries(v.errors).filter(([k]) => (STEP_OF[k as keyof typeof STEP_OF] ?? 0) <= upTo));
    if (!Object.keys(relevant).length) return true;
    setErrors(relevant);
    const first = Math.min(...Object.keys(relevant).map((k) => STEP_OF[k as keyof typeof STEP_OF] ?? 0));
    goTo(first, true);
    audio.play("click");
    window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(), 350);
    return false;
  };

  const goTo = (n: number, force = false) => {
    if (!force && n > step && n >= 2 && !check(Math.min(n - 1, 2))) return;
    audio.play("click");
    setStep(n);
    setView(null);
    const top = root.current?.querySelector("[data-create-body]")?.getBoundingClientRect().top ?? 0;
    if (top < 0) root.current?.querySelector("[data-create-body]")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  };

  const createLink = async () => {
    if (!check(3)) return;
    const v = validateCard(card);
    if (!v.ok) return;
    setSaving(true);
    setFail("");
    try {
      // encrypted here, in the browser: the server only ever receives ciphertext
      const key = newCardKey();
      const sealed = await seal(v.value, key);
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sealed, kind: v.value.gift ? "gift" : "card", website: hp.current?.value ?? "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFail(data.error ?? (res.status === 429 ? "You've made a lot of cards! Take a breather and try again in a few minutes." : "The elves dropped something. Please try again."));
        return;
      }
      // the key rides in the #fragment, which browsers never send to any server
      const c: Created = { id: data.id, path: `${data.path}#${key}`, inboxPath: `${data.inboxPath}#${key}`, snapshot: JSON.stringify(card) };
      setCreated(c);
      addSent({ id: c.id, to: card.to.trim(), path: c.path, inboxPath: c.inboxPath });
      audio.play("bells");
      poppers();
    } catch {
      setFail("Couldn't reach the North Pole. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const startOver = () => {
    audio.play("whoosh");
    setCard({ ...BLANK, from: card.from });
    setCreated(null);
    setErrors({});
    setStep(0);
    setView(null);
  };

  const stale = created && created.snapshot !== JSON.stringify(card);
  const shownView = view ?? (DEFAULT_VIEW[step] === "gift" && !card.gift ? "inside" : DEFAULT_VIEW[step]);

  return (
    <section ref={root} id="create" aria-labelledby="create-title" className="relative isolate z-[6] overflow-hidden bg-[radial-gradient(100%_60%_at_50%_0%,#174a3a_0%,#0b2e24_45%,#061c15_100%)] px-4 py-24 md:px-10 md:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
      <div className="mx-auto max-w-7xl">
        <div data-create-head className="mx-auto max-w-2xl text-center">
          <p className="eyebrow text-[0.62rem] text-gold">✦ Make someone&apos;s day ✦</p>
          <h2 id="create-title" className="mt-4 font-display text-[clamp(2.4rem,6vw,4.4rem)] leading-[1.02] text-snow">
            Create your own <em className="text-gold-gradient">Christmas card</em> &amp; gift
          </h2>
          <p className="mt-4 text-champagne/70">Pick a design, write from the heart, tuck in a little gift, and send a link. They&apos;ll open it like a real present.</p>
        </div>

        {/* stepper */}
        <ol className="mx-auto mt-12 flex max-w-2xl items-center justify-between gap-1" aria-label="Steps">
          {STEPS.map((s, n) => (
            <li key={s.title} className="flex flex-1 items-center gap-1 last:flex-none">
              <button type="button" onClick={() => goTo(n)} aria-current={n === step ? "step" : undefined} className="group flex items-center gap-2">
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold transition-all duration-500 ${n === step ? "scale-110 bg-gold text-night shadow-[0_0_24px_rgba(243,201,107,0.6)]" : n < step ? "bg-gold/30 text-gold" : "bg-black/30 text-champagne/50 group-hover:text-champagne"}`}
                >
                  {n < step ? "✓" : n + 1}
                </span>
                <span className={`hidden text-sm sm:inline ${n === step ? "text-snow" : "text-champagne/50"}`}>{s.title}</span>
              </button>
              {n < STEPS.length - 1 && <span aria-hidden className={`mx-1 h-px flex-1 transition-colors duration-500 ${n < step ? "bg-gold/50" : "bg-champagne/15"}`} />}
            </li>
          ))}
        </ol>

        <div data-create-body className="mt-10 grid scroll-mt-24 gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-start">
          <div ref={panel} className="frost rounded-[1.75rem] p-5 sm:p-7">
            <div data-step-body key={step}>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.25em] text-gold/80">
                Step {step + 1} of {STEPS.length}
              </p>
              <h3 className="mb-6 mt-1 font-display text-3xl text-snow">{STEPS[step].lead}</h3>

              {step === 0 && <ChristmasCardTemplates value={card.template} onChange={(t) => (audio.play("pop"), set({ template: t }))} />}
              {step === 1 && <CardPersonalisation card={card} errors={errors} set={set} />}
              {step === 2 && (
                <div className="flex flex-col gap-8">
                  <GiftSelector gift={card.gift} template={card.template} error={errors.gift} onChange={(g) => set({ gift: g })} />
                  <div className="border-t border-champagne/10 pt-6">
                    <MusicPicker value={card.music} onChange={(m) => set({ music: m })} />
                  </div>
                </div>
              )}
              {step === 3 &&
                (created && !stale ? (
                  <>
                    <ShareCard created={{ path: created.path, inboxPath: created.inboxPath, to: card.to.trim(), from: card.from.trim(), gift: !!card.gift, card }} />
                    <div className="mt-6 flex flex-wrap justify-center gap-3 border-t border-champagne/10 pt-6">
                      <button type="button" onClick={() => setPreview(card.gift ? "gift" : "card")} className="btn-ghost">
                        <Eye size={15} /> Watch it again
                      </button>
                      <button type="button" onClick={startOver} className="btn-ghost">
                        <RotateCcw size={15} /> Make another
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col gap-5">
                    {stale && (
                      <p role="status" className="rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm text-champagne">
                        ✏️ You changed the card after creating its link. The old link still shows the earlier version. Create a new link to send this one.
                      </p>
                    )}
                    <dl className="grid gap-3 rounded-2xl bg-black/20 p-5 text-sm sm:grid-cols-2">
                      {[
                        ["Design", TEMPLATES[card.template].label, 0],
                        ["To / From", `${card.to || "—"} / ${card.from || "—"}`, 1],
                        ["Message", card.message || "—", 1],
                        ["Gift", card.gift ? `${GIFT_INFO[card.gift.item].label} · ${card.gift.box === "classic" ? "matching paper" : `${BOXES[card.gift.box].label} paper`}` : "Just the card", 2],
                        ["Music", `${MUSIC_INFO[card.music].icon} ${MUSIC_INFO[card.music].label}`, 2],
                      ].map(([k, v, s]) => (
                        <div key={k as string} className="min-w-0">
                          <dt className="flex items-center justify-between text-xs text-champagne/50">
                            {k}
                            <button type="button" onClick={() => goTo(s as number)} className="inline-flex items-center gap-1 text-gold/80 hover:text-gold">
                              <PenLine size={11} /> Edit
                            </button>
                          </dt>
                          <dd className="mt-0.5 line-clamp-2 break-words text-snow">{v}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <button type="button" onClick={() => check(3) && setPreview("card")} className="btn-ghost justify-center !py-3.5">
                        <Eye size={15} /> Preview the card
                      </button>
                      <button type="button" disabled={!card.gift} onClick={() => check(3) && setPreview("gift")} className="btn-ghost justify-center !py-3.5 disabled:opacity-40">
                        <GiftIcon size={15} /> Test the gift
                      </button>
                    </div>
                    <input ref={hp} name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
                    <button type="button" onClick={() => check(3) && setNote(true)} disabled={saving} className="btn-glow justify-center !py-4 text-base disabled:opacity-70">
                      {saving ? <Loader2 size={18} className="animate-spin" /> : <Link2 size={18} />} {saving ? "Wrapping it up…" : stale ? "Create a new link" : "Create my link"}
                    </button>
                    {fail && (
                      <p role="alert" className="text-center text-sm text-rose">
                        {fail}
                      </p>
                    )}
                    <p className="text-center text-xs leading-relaxed text-champagne/50">
                      🔒 No sign-up. Your card is encrypted in your browser before it&apos;s saved, so only people with the link can read it.
                      <br />
                      🗓️ This site is only here for Christmas 2026: every card and reply is deleted on {CLOSING_DAY}. You can save your card as a picture to keep.
                    </p>
                  </div>
                ))}
            </div>

            {/* back / next */}
            {step < 3 && (
              <div className="mt-8 flex items-center justify-between border-t border-champagne/10 pt-5">
                <button type="button" onClick={() => goTo(step - 1)} disabled={step === 0} className="btn-ghost disabled:invisible">
                  <ArrowLeft size={15} /> Back
                </button>
                <button type="button" onClick={() => goTo(step + 1)} className="btn-glow">
                  {step === 2 ? "Preview & send" : "Next"} <ArrowRight size={15} />
                </button>
              </div>
            )}
            {step === 3 && !created && (
              <div className="mt-6">
                <button type="button" onClick={() => goTo(2)} className="btn-ghost">
                  <ArrowLeft size={15} /> Back
                </button>
              </div>
            )}
          </div>

          <aside aria-label="Live preview" className="rounded-[1.75rem] bg-black/15 p-5 sm:p-7 lg:sticky lg:top-24">
            <p className="mb-4 text-center font-mono text-[0.62rem] uppercase tracking-[0.25em] text-champagne/50">Live preview</p>
            <CardPreview card={card} view={shownView} onView={setView} />
            {card.gift && step < 3 && (
              <div className="mt-5 flex justify-center">
                <button type="button" onClick={() => check(2) && setPreview("gift")} className="btn-ghost !py-2.5 text-xs">
                  <GiftIcon size={14} /> Test the gift
                </button>
              </div>
            )}
          </aside>
        </div>
      </div>

      {preview && <PreviewModal card={card} start={preview} onClose={() => setPreview(null)} />}

      <FriendlyNote
        open={note}
        onClose={() => setNote(false)}
        eyebrow="A little note before you send"
        title={
          <>
            This magic is just for <em className="text-[#b3344f]">Christmas</em> ✨
          </>
        }
        actions={
          <>
            <button
              type="button"
              className={notePrimary}
              onClick={() => {
                setNote(false);
                createLink();
              }}
            >
              Lovely, create my link
            </button>
            <button type="button" className={noteGhost} onClick={() => setNote(false)}>
              Not just yet
            </button>
          </>
        }
      >
        <p>
          This is a little pop-up website, here for the festive season only. On {CLOSING_DAY} we&apos;ll gently tidy everything away: every card and reply is
          deleted, and the site closes at midnight tonight (NZ time).
        </p>
        <p>
          Your card will keep sparkling until then. To keep the memory forever, save it as a picture once your link is ready, or any time from your inbox.
        </p>
      </FriendlyNote>
    </section>
  );
}
