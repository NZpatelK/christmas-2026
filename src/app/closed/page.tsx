import type { Metadata } from "next";
import ClosedSign from "@/components/season/ClosedSign";

export const metadata: Metadata = {
  title: { absolute: "Santa's Post Office is closed · farewell & thank you! 🎅" },
  description: "Santa's Post Office has closed for Christmas 2026. Thank you for every card, gift and reply you sent!",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <ClosedSign />;
}
