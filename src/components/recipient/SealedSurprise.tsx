"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { validateCard, withDefaults, type CardInput, type CardRecord } from "@/lib/cards";
import { keyFromHash, unseal } from "@/lib/crypto";
import RecipientExperience from "./RecipientExperience";
import { SurpriseLoading } from "./SurpriseLoading";

type State = { status: "opening" } | { status: "ok"; card: CardInput; key: string } | { status: "nokey" | "bad" };

/**
 * The server sends only the encrypted card. It's unlocked here with the key
 * from the link's #fragment, which never leaves this browser.
 */
export default function SealedSurprise({ record, start }: { record: CardRecord; start: "card" | "gift" }) {
  const [state, setState] = useState<State>({ status: "opening" });

  useEffect(() => {
    let live = true;
    (async () => {
      const key = keyFromHash();
      if (!key) return { status: "nokey" } as const;
      try {
        const v = validateCard(await unseal(record.sealed, key));
        return v.ok ? ({ status: "ok", card: withDefaults(v.value), key } as const) : ({ status: "bad" } as const);
      } catch {
        return { status: "bad" } as const;
      }
    })().then((s) => live && setState(s));
    // if the link is fixed up in the same tab (the #key added), unlock again
    const again = () => window.location.reload();
    window.addEventListener("hashchange", again);
    return () => {
      live = false;
      window.removeEventListener("hashchange", again);
    };
  }, [record]);

  if (state.status === "opening") return <SurpriseLoading />;
  if (state.status === "ok") return <RecipientExperience card={state.card} id={record.id} cardKey={state.key} start={start} />;
  return (
    <div className="relative z-10 grid h-[100svh] place-items-center px-6 text-center">
      <div className="max-w-md">
        <p className="text-6xl" aria-hidden>
          🔐
        </p>
        <h1 className="mt-5 font-display text-3xl text-snow">This link is missing its secret part</h1>
        <p className="mt-3 text-sm leading-relaxed text-champagne/75">
          {state.status === "nokey"
            ? "Every card is locked so only the person with the full link can read it. The end of this link (after the #) seems to have been cut off. Ask the sender to share the whole link again."
            : "This link doesn't unlock the card. Part of it may have been changed or cut off when it was copied. Ask the sender to share the whole link again."}
        </p>
        <Link href="/#create" className="btn-ghost mt-6 inline-flex">
          Make a card of your own
        </Link>
      </div>
    </div>
  );
}
