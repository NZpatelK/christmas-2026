"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CLOSING_DAY, sharePath, validateCard, validateReply, withDefaults, type CardInput, type CardRecord, type ReplyInput, type ReplyRecord } from "@/lib/cards";
import { keyFromHash, unseal } from "@/lib/crypto";
import CardCover from "@/components/card/CardCover";
import KeepsakeButton from "@/components/card/Keepsake";
import InboxActions from "@/components/creator/InboxActions";
import { COPYRIGHT } from "@/lib/brand";

type Reply = ReplyInput & { id: string; createdAt: number };
type State = { status: "opening" } | { status: "ok"; card: CardInput; key: string; replies: Reply[] } | { status: "nokey" | "bad" };

const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * The sender's inbox. The server only has the locked card and locked replies;
 * they are unlocked here with the key at the end of the inbox link (after #).
 */
export default function InboxView({ record, sealedReplies }: { record: CardRecord; sealedReplies: ReplyRecord[] }) {
  const [state, setState] = useState<State>({ status: "opening" });

  useEffect(() => {
    let live = true;
    (async (): Promise<State> => {
      const key = keyFromHash();
      if (!key) return { status: "nokey" };
      try {
        const v = validateCard(await unseal(record.sealed, key));
        if (!v.ok) return { status: "bad" };
        const replies: Reply[] = [];
        for (const r of sealedReplies) {
          try {
            const rv = validateReply(await unseal(r.sealed, key));
            if (rv.ok) replies.push({ ...rv.value, id: r.id, createdAt: r.createdAt });
          } catch {
            /* a reply that doesn't unlock is skipped */
          }
        }
        return { status: "ok", card: withDefaults(v.value), key, replies };
      } catch {
        return { status: "bad" };
      }
    })().then((s) => live && setState(s));
    // if the link is fixed up in the same tab (the #key added), unlock again
    const again = () => window.location.reload();
    window.addEventListener("hashchange", again);
    return () => {
      live = false;
      window.removeEventListener("hashchange", again);
    };
  }, [record, sealedReplies]);

  if (state.status === "opening") {
    return (
      <p role="status" className="py-32 text-center font-display text-2xl italic text-champagne">
        Unlocking your inbox…
      </p>
    );
  }
  if (state.status !== "ok") {
    return (
      <div className="mx-auto max-w-md px-6 py-28 text-center">
        <p className="text-6xl" aria-hidden>
          🔐
        </p>
        <h1 className="mt-5 font-display text-3xl text-snow">This inbox link is missing its secret part</h1>
        <p className="mt-3 text-sm leading-relaxed text-champagne/75">
          Your card and its replies are locked, and only the full inbox link (including the part after the #) can unlock them. Open the inbox from “My cards” on the
          device you made the card on, or use the full link you saved.
        </p>
        <Link href="/" className="btn-ghost mt-6 inline-flex">
          Back to Christmas
        </Link>
      </div>
    );
  }

  const { card, key, replies } = state;
  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-10 md:pt-16">
      <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:items-end sm:text-left">
        <div className="relative h-[9.4rem] w-[6.75rem] shrink-0 -rotate-3 overflow-hidden rounded-lg shadow-[0_20px_40px_-14px_rgba(0,0,0,0.6)]">
          <CardCover template={card.template} />
        </div>
        <div>
          <p className="eyebrow text-[0.62rem] text-gold">Your Christmas inbox</p>
          <h1 className="mt-2 font-display text-4xl leading-tight text-snow md:text-5xl">
            Replies from <em className="text-gold-gradient">{card.to}</em>
          </h1>
          <p className="mt-2 text-sm text-champagne/70">Keep this page bookmarked. It&apos;s private to you, and new replies appear here.</p>
        </div>
      </div>

      <InboxActions cardPath={`${sharePath(record)}#${key}`}>
        <KeepsakeButton card={card} replies={replies} label={replies.length ? "Save card & replies" : "Save the card"} />
      </InboxActions>

      <p className="mt-6 rounded-2xl border border-gold/25 bg-gold/5 px-4 py-3 text-sm leading-relaxed text-champagne/80">
        🗓️ This website is only here for Christmas 2026. Your card and every reply are deleted on <strong className="text-champagne">{CLOSING_DAY}</strong> and the site
        closes tonight at midnight (NZ time). Save them to keep the memory.
      </p>

      <section aria-label="Replies" className="mt-10 flex flex-col gap-5">
        {replies.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-champagne/25 px-6 py-14 text-center">
            <p className="text-5xl" aria-hidden>
              📭
            </p>
            <p className="mt-4 font-display text-2xl italic text-champagne">No replies yet</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-champagne/60">
              Once {card.to} opens your {card.gift ? "gift" : "card"} and writes back, their reply will be waiting here.
            </p>
          </div>
        ) : (
          [...replies].reverse().map((r) => (
            <article key={r.id} className="relative rounded-3xl bg-[linear-gradient(170deg,#fffaf0,#f3e7cd)] p-6 text-[#2b2320] shadow-[0_20px_50px_-24px_rgba(0,0,0,0.7)] md:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-script text-4xl leading-none text-[#b3344f]">{r.name}</p>
                <time dateTime={new Date(r.createdAt).toISOString()} className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-[#2b2320]/50">
                  {when.format(r.createdAt)}
                </time>
              </div>
              <p className="mt-3 whitespace-pre-line break-words font-hand text-2xl leading-snug">{r.message}</p>
              {r.emojis.length > 0 && <p className="mt-3 text-2xl tracking-widest">{r.emojis.join(" ")}</p>}
            </article>
          ))
        )}
      </section>
      <p className="mt-12 text-center text-[0.7rem] text-champagne/40">{COPYRIGHT}</p>
    </div>
  );
}
