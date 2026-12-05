import type { Metadata } from "next";
import SharedCardPage from "@/components/recipient/SharedCardPage";

export const metadata: Metadata = {
  title: "Someone special sent you a Christmas card 💌",
  description: "Open it to read your personalised Christmas message.",
  robots: { index: false, follow: false },
  openGraph: { title: "Someone special sent you a Christmas card 💌", description: "Open it to read your personalised Christmas message." },
};

export default function Page({ params }: PageProps<"/card/[id]">) {
  return <SharedCardPage params={params} start="card" />;
}
