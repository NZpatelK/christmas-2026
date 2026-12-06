import type { Metadata, Viewport } from "next";
import { Caveat, Geist, Geist_Mono, Great_Vibes, Instrument_Serif } from "next/font/google";
import "./globals.css";
import { BRAND, COPYRIGHT, COPYRIGHT_YEAR } from "@/lib/brand";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});
const vibes = Great_Vibes({ variable: "--font-vibes", subsets: ["latin"], weight: "400" });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"] });

const description =
  "Send a little Christmas magic. Create a personalised Christmas card with a gift inside — a teddy, a mystery box, a secret note — and share it with one link. Free, no sign-up.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  ),
  title: { default: "Merry Christmas! Create & send a Christmas card and gift 🎄", template: "%s · Christmas" },
  description,
  keywords: ["Christmas card", "e-card", "online Christmas card", "Christmas gift", "Christmas greeting", "Merry Christmas", "send a Christmas card"],
  authors: [{ name: BRAND }],
  creator: BRAND,
  publisher: BRAND,
  other: { copyright: COPYRIGHT },
  openGraph: { type: "website", siteName: "Christmas", title: "Merry Christmas! Send someone a little Christmas magic", description },
  twitter: { card: "summary_large_image", title: "Merry Christmas! Send someone a little Christmas magic", description },
};

export const viewport: Viewport = {
  themeColor: "#0b2e24",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrument.variable} ${vibes.variable} ${caveat.variable} antialiased`}
      suppressHydrationWarning
    >
      <body>
        {children}
        <script
          type="application/ld+json"
          // static, trusted data describing the site's owner
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "Christmas",
              copyrightHolder: { "@type": "Organization", name: BRAND },
              copyrightYear: COPYRIGHT_YEAR,
              creator: { "@type": "Organization", name: BRAND },
            }),
          }}
        />
      </body>
    </html>
  );
}
