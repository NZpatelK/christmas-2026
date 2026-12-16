import { CLOSING_DAY } from "@/lib/cards";
import { BRAND, COPYRIGHT } from "@/lib/brand";

/** A quiet goodnight at the bottom of the page. */
export default function Footer() {
  return (
    <footer className="relative bg-[#04140e] px-6 py-14 text-center text-champagne/60">
      <p className="font-script text-5xl text-gold-gradient">Merry Christmas</p>
      <p className="mt-3 text-sm">and a happy, healthy 2027 to you and yours.</p>
      <nav aria-label="Footer" className="mt-6 flex justify-center gap-6 text-xs uppercase tracking-[0.25em]">
        <a href="#home" className="hover:text-gold">Top</a>
        <a href="#inspiration" className="hover:text-gold">The spirit</a>
        <a href="#create" className="hover:text-gold">Create a card</a>
      </nav>
      <p className="mx-auto mt-8 max-w-md text-xs leading-relaxed text-champagne/55">
        🗓️ This website is only here for Christmas 2026. All cards and replies are deleted on {CLOSING_DAY} and the site closes tonight at midnight (NZ time), so save your
        cards to keep them.
      </p>
      <p className="mt-4 text-[0.7rem] text-champagne/35">Made with ✦ and a lot of cocoa. No sign-up, no tracking.</p>
      <div className="mx-auto mt-8 max-w-lg border-t border-champagne/10 pt-6 text-[0.7rem] leading-relaxed text-champagne/45">
        <p className="font-medium text-champagne/70">{COPYRIGHT}</p>
        <p className="mt-1.5">
          The name, design, illustrations, card artwork, music arrangements, text and code of this website are the original work of {BRAND} and are protected by
          copyright. Please don&apos;t copy, reproduce or reuse them without written permission. Cards you make and save are yours to keep and share personally.
        </p>
      </div>
    </footer>
  );
}
