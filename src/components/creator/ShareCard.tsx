"use client";

import { useRef, useState } from "react";
import { CLOSING_DAY, type CardInput } from "@/lib/cards";
import KeepsakeButton from "@/components/card/Keepsake";
import { Check, Copy, ExternalLink, Inbox, Mail, Share2 } from "lucide-react";
import { gsap, useGSAP } from "@/lib/gsap";
import { audio } from "@/lib/audio";

type Created = { path: string; inboxPath: string; to: string; from: string; gift: boolean; card: CardInput };

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // older browsers: a hidden textarea still works
      const t = document.createElement("textarea");
      t.value = text;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    audio.play("pop");
    setCopied(what);
    window.setTimeout(() => setCopied((c) => (c === what ? null : c)), 2000);
  };
  return { copied, copy };
}

/** The finished link, every way to send it, and the private link for replies. */
export default function ShareCard({ created }: { created: Created }) {
  const root = useRef<HTMLDivElement>(null);
  const { copied, copy } = useCopy();
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const url = origin + created.path;
  const inbox = origin + created.inboxPath;
  const what = created.gift ? "a Christmas gift 🎁" : "a Christmas card 💌";
  const text = `${created.to}, ${created.from} sent you ${what}. Open it here:`;

  useGSAP(() => gsap.from("[data-share] > *", { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: "expo.out" }), { scope: root });

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "A Christmas surprise", text, url });
        return;
      } catch {
        return; // cancelled
      }
    }
    copy("link", url);
  };

  const enc = encodeURIComponent;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${text} ${url}`)}`, bg: "#25D366" },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, bg: "#1877F2" },
  ];

  return (
    <div ref={root}>
      <div data-share className="flex flex-col gap-5">
        <div className="text-center">
          <p className="text-5xl" aria-hidden>
            🎉
          </p>
          <h3 className="mt-2 font-display text-3xl text-snow">Your surprise is ready!</h3>
          <p className="mt-1 text-sm text-champagne/70">Send this link to {created.to}. It opens straight to the wrapped surprise.</p>
        </div>

        <div className="flex items-center gap-2 rounded-2xl border border-gold/30 bg-black/25 p-2 pl-4">
          <input readOnly value={url} aria-label="Your card link" onFocus={(e) => e.currentTarget.select()} className="min-w-0 flex-1 bg-transparent font-mono text-sm text-gold outline-none" />
          <button type="button" onClick={() => copy("link", url)} className="btn-glow !px-4 !py-2.5 text-xs">
            {copied === "link" ? <Check size={14} /> : <Copy size={14} />} {copied === "link" ? "Copied!" : "Copy"}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button type="button" onClick={share} className="btn-ghost justify-center">
            <Share2 size={15} /> Share
          </button>
          {links.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="btn-ghost justify-center" style={{ borderColor: `${l.bg}88` }}>
              <span className="h-2 w-2 rounded-full" style={{ background: l.bg }} /> {l.label}
            </a>
          ))}
          <a href={`mailto:?subject=${enc("A Christmas surprise for you 🎄")}&body=${enc(`${text}\n\n${url}`)}`} className="btn-ghost justify-center">
            <Mail size={15} /> Email
          </a>
        </div>

        <a href={created.path} target="_blank" rel="noopener" className="mx-auto inline-flex items-center gap-1.5 text-sm text-champagne/70 underline-offset-4 hover:text-gold hover:underline">
          <ExternalLink size={14} /> Open it like they will
        </a>

        <div className="rounded-2xl border border-dashed border-champagne/25 p-4">
          <p className="flex items-center gap-2 font-display text-xl text-snow">
            <Inbox size={18} className="text-gold" /> Your private reply inbox
          </p>
          <p className="mt-1 text-xs leading-relaxed text-champagne/65">
            When {created.to} sends a reply, it lands here. Keep this link to yourself. Anyone with it can read the replies. It&apos;s also saved under “My cards” in this browser.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => copy("inbox", inbox)} className="btn-ghost !py-2.5 text-xs">
              {copied === "inbox" ? <Check size={14} /> : <Copy size={14} />} {copied === "inbox" ? "Copied!" : "Copy inbox link"}
            </button>
            <a href={created.inboxPath} className="btn-ghost !py-2.5 text-xs">
              <Inbox size={14} /> Open inbox
            </a>
          </div>
        </div>

        <div className="rounded-2xl border border-gold/30 bg-gold/5 p-4">
          <p className="font-display text-xl text-snow">🗓️ Here for Christmas only</p>
          <p className="mt-1 text-xs leading-relaxed text-champagne/70">
            This website is only open for Christmas 2026. All cards and replies are deleted on <strong className="text-champagne">{CLOSING_DAY}</strong> and the site closes tonight at midnight (NZ time).
            Save a copy of your card to keep the memory, and come back to your inbox before then.
          </p>
          <div className="mt-3">
            <KeepsakeButton card={created.card} className="btn-ghost !py-2.5 text-xs" />
          </div>
        </div>
      </div>
    </div>
  );
}
