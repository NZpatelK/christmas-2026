"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import type { CardInput } from "@/lib/cards";
import Backdrop from "@/components/scene/Backdrop";
import SnowCanvas from "@/components/snow/SnowCanvas";
import RecipientExperience from "@/components/recipient/RecipientExperience";

/** Plays the whole recipient experience over the page, exactly as it will be seen. */
export default function PreviewModal({ card, start, onClose }: { card: CardInput; start: "card" | "gift"; onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Preview of your surprise" className="fixed inset-0 z-[70] overflow-hidden bg-night">
      <Backdrop />
      <SnowCanvas />
      <RecipientExperience card={card} start={start} preview onClose={onClose} />
    </div>,
    document.body,
  );
}
