"use client";

import { useRef, useState } from "react";
import { Loader2, Send, X } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { audio } from "@/lib/audio";
import { LIMITS, REPLY_EMOJIS, validateReply, type Errors, type ReplyInput } from "@/lib/cards";
import { seal } from "@/lib/crypto";
import { floatEmoji } from "./effects";

/**
 * 💌 Send a Reply: the recipient writes back. No account needed; the sender
 * reads it from their private inbox link.
 */
export default function ReplyToCard({ cardId, cardKey, to, from, onClose }: { cardId: string; cardKey: string; to: string; from: string; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState<ReplyInput>({ name: to, message: "", emojis: [] });
  const [errors, setErrors] = useState<Errors<ReplyInput>>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [fail, setFail] = useState("");
  const hp = useRef<HTMLInputElement>(null);

  useGSAP(
    () => {
      gsap.from("[data-sheet]", { y: 60, autoAlpha: 0, duration: 0.7, ease: "expo.out" });
      gsap.from("[data-scrim]", { autoAlpha: 0, duration: 0.3 });
    },
    { scope: root },
  );
  useGSAP(
    () => {
      if (state === "sent") gsap.from("[data-sent] > *", { y: 20, autoAlpha: 0, stagger: 0.12, duration: 0.8, ease: "back.out(1.6)" });
    },
    { scope: root, dependencies: [state] },
  );

  const toggle = (e: string) =>
    setForm((f) => ({ ...f, emojis: f.emojis.includes(e) ? f.emojis.filter((x) => x !== e) : f.emojis.length >= LIMITS.replyEmojis ? f.emojis : [...f.emojis, e] }));

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const v = validateReply(form);
    if (!v.ok) {
      setErrors(v.errors);
      return;
    }
    setErrors({});
    setFail("");
    setState("sending");
    try {
      const res = await fetch(`/api/cards/${cardId}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // encrypted with the card's key, so only the sender (who has the full link) can read it
        body: JSON.stringify({ sealed: await seal(v.value, cardKey), website: hp.current?.value ?? "" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrors(data.errors ?? {});
        setFail(data.error ?? "Something went wrong. Please try again.");
        setState("idle");
        return;
      }
      setState("sent");
      audio.play("chime", { note: 93 });
      const r = root.current!.querySelector("[data-sheet]")!.getBoundingClientRect();
      floatEmoji(r.left + r.width / 2, r.top + r.height / 2, form.emojis.length ? form.emojis : ["💌", "❤️", "✨"], 18);
    } catch {
      setFail("You seem to be offline. Please check your connection and try again.");
      setState("idle");
    }
  };

  const field = "w-full rounded-xl border bg-white/70 px-4 py-3 text-base text-[#2b2320] placeholder:text-[#2b2320]/40 focus:outline-none focus:ring-2 focus:ring-[#b3344f]/40";
  return (
    <div ref={root} className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-labelledby="reply-title" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div data-scrim className="absolute inset-0 bg-[#03061a]/70 backdrop-blur-md" onClick={onClose} />
      <div data-sheet className="relative max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] p-6 text-[#2b2320] shadow-2xl sm:rounded-[28px] sm:p-8">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-[#2b2320]/15 hover:bg-black/5">
          <X size={16} />
        </button>
        {state === "sent" ? (
          <div data-sent className="py-6 text-center">
            <p className="text-5xl">💌</p>
            <h2 id="reply-title" className="mt-4 font-script text-5xl text-[#b3344f]">Sent with love</h2>
            <p className="mx-auto mt-3 max-w-xs text-sm leading-relaxed text-[#2b2320]/75">Your reply is tucked safely in {from}&apos;s Christmas inbox. They&apos;re going to love it.</p>
            <button type="button" onClick={onClose} className="mt-6 rounded-full bg-[#b3344f] px-6 py-3 text-sm text-white hover:bg-[#9c2a42]">
              Back to my card
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <p className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-[#b3344f]">Write back</p>
            <h2 id="reply-title" className="mt-1 font-display text-3xl leading-tight">
              Send a reply to <em className="text-[#b3344f]">{from}</em>
            </h2>
            <input ref={hp} type="text" name="website" tabIndex={-1} autoComplete="off" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />

            <label className="mt-5 block">
              <span className="mb-1.5 block text-xs font-medium text-[#2b2320]/70">Your name</span>
              <input
                className={`${field} ${errors.name ? "border-[#b3344f]" : "border-[#2b2320]/15"}`}
                value={form.name}
                maxLength={LIMITS.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "r-name-err" : undefined}
              />
              {errors.name && <span id="r-name-err" className="mt-1 block text-xs text-[#b3344f]">{errors.name}</span>}
            </label>
            <label className="mt-4 block">
              <span className="mb-1.5 block text-xs font-medium text-[#2b2320]/70">Your message</span>
              <textarea
                className={`${field} min-h-[8rem] resize-none font-hand text-xl leading-snug ${errors.message ? "border-[#b3344f]" : "border-[#2b2320]/15"}`}
                value={form.message}
                maxLength={LIMITS.replyMessage}
                placeholder={`Thank you, ${from}! …`}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "r-msg-err" : undefined}
              />
              {errors.message && <span id="r-msg-err" className="mt-1 block text-xs text-[#b3344f]">{errors.message}</span>}
            </label>
            <fieldset className="mt-4">
              <legend className="mb-2 text-xs font-medium text-[#2b2320]/70">Add some emoji (up to {LIMITS.replyEmojis})</legend>
              <div className="flex flex-wrap gap-2">
                {REPLY_EMOJIS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    aria-pressed={form.emojis.includes(e)}
                    onClick={() => toggle(e)}
                    className={`grid h-11 w-11 place-items-center rounded-full border text-xl transition ${form.emojis.includes(e) ? "scale-110 border-[#b3344f] bg-[#b3344f]/10" : "border-[#2b2320]/15 hover:border-[#b3344f]/50"}`}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </fieldset>
            {fail && (
              <p role="alert" className="mt-4 rounded-xl bg-[#b3344f]/10 px-4 py-3 text-sm text-[#7a2133]">
                {fail}
              </p>
            )}
            <button type="submit" disabled={state === "sending"} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b3344f] px-6 py-4 text-sm font-medium text-white shadow-lg shadow-[#b3344f]/30 transition hover:bg-[#9c2a42] disabled:opacity-60">
              {state === "sending" ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {state === "sending" ? "Sending…" : `Send to ${from}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
