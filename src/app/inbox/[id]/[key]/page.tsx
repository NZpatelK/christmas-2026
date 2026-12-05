import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { ID_RE, KEY_RE } from "@/lib/cards";
import { getInbox } from "@/lib/server/db";
import InboxView from "@/components/inbox/InboxView";

export const metadata: Metadata = {
  title: "Your Christmas inbox 💌",
  description: "Replies to the Christmas card you sent.",
  robots: { index: false, follow: false },
};

async function Inbox({ params }: { params: Promise<{ id: string; key: string }> }) {
  const { id, key } = await params;
  if (!ID_RE.test(id) || !KEY_RE.test(key)) notFound();
  await connection();
  const inbox = await getInbox(id, key);
  if (!inbox) notFound();
  // still locked: InboxView unlocks it in the browser with the key after the #
  return <InboxView record={inbox.card} sealedReplies={inbox.replies} />;
}

export default function Page({ params }: PageProps<"/inbox/[id]/[key]">) {
  return (
    <main className="min-h-[100svh] bg-[radial-gradient(120%_70%_at_50%_0%,#1d5a47_0%,#0b2e24_45%,#05140f_100%)]">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-6">
        <Link href="/" className="flex items-center gap-2 font-display text-xl italic text-champagne">
          <span className="text-gold">✦</span> Christmas
        </Link>
        <Link href="/#create" className="btn-ghost !py-2.5 text-xs">
          Make another card
        </Link>
      </header>
      <Suspense
        fallback={
          <p role="status" className="py-32 text-center font-display text-2xl italic text-champagne">
            Opening your inbox…
          </p>
        }
      >
        <Inbox params={params} />
      </Suspense>
    </main>
  );
}
