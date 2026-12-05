import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ID_RE } from "@/lib/cards";
import { getCard } from "@/lib/server/db";
import Backdrop from "@/components/scene/Backdrop";
import SnowCanvas from "@/components/snow/SnowCanvas";
import FxCanvas from "@/components/fx/FxCanvas";
import Toasts from "@/components/layout/Toasts";
import SealedSurprise from "./SealedSurprise";
import { SurpriseLoading } from "./SurpriseLoading";

async function Loader({ params, start }: { params: Promise<{ id: string }>; start: "card" | "gift" }) {
  const { id } = await params;
  if (!ID_RE.test(id)) notFound();
  await connection();
  const card = await getCard(id);
  if (!card) notFound();
  return <SealedSurprise record={card} start={start} />;
}

export { SurpriseLoading };

/** Shared by /card/[id] and /gift/[id]: load the card, then hand it to the experience. */
export default function SharedCardPage({ params, start }: { params: Promise<{ id: string }>; start: "card" | "gift" }) {
  return (
    <main className="relative h-[100svh] overflow-hidden">
      <Backdrop />
      <SnowCanvas />
      <Suspense fallback={<SurpriseLoading />}>
        <Loader params={params} start={start} />
      </Suspense>
      <FxCanvas />
      <Toasts />
      <div className="grain" aria-hidden />
    </main>
  );
}
