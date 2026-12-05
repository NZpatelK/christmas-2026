import { CLOSING_DAY } from "@/lib/cards";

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
        🗓️ This website is only here for Christmas 2026. All cards and replies are deleted on {CLOSING_DAY} and the site closes in the new year, so save your
        cards to keep them.
      </p>
      <p className="mt-4 text-[0.7rem] text-champagne/35">Made with ✦ and a lot of cocoa. No sign-up, no tracking.</p>
    </footer>
  );
}
