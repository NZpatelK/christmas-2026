"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ExternalLink, Link2, RefreshCw } from "lucide-react";

/** Refresh for new replies, and quick access to the card that was sent. */
export default function InboxActions({ cardPath, children }: { cardPath: string; children?: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3 sm:justify-start">
      <button type="button" onClick={() => start(() => router.refresh())} className="btn-glow" disabled={pending}>
        <RefreshCw size={15} className={pending ? "animate-spin" : ""} /> Check for new replies
      </button>
      <button
        type="button"
        className="btn-ghost"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(window.location.origin + cardPath);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard blocked */
          }
        }}
      >
        {copied ? <Check size={15} /> : <Link2 size={15} />} {copied ? "Copied" : "Copy card link"}
      </button>
      <a href={cardPath} target="_blank" rel="noopener" className="btn-ghost">
        <ExternalLink size={15} /> View the card
      </a>
      {children}
    </div>
  );
}
