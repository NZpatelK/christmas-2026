import type { Metadata } from "next";
import SharedCardPage from "@/components/recipient/SharedCardPage";

export const metadata: Metadata = {
  title: "Someone special sent you a Christmas gift 🎁",
  description: "Open it to see your surprise.",
  robots: { index: false, follow: false },
  openGraph: { title: "Someone special sent you a Christmas gift 🎁", description: "Open it to see your surprise." },
};

export default function Page({ params }: PageProps<"/gift/[id]">) {
  return <SharedCardPage params={params} start="gift" />;
}
