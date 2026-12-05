import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-[radial-gradient(120%_85%_at_50%_105%,#4a2032_0%,#1d1030_38%,#0a0c24_70%,#05061a_100%)] px-6 text-center">
      <div className="max-w-md">
        <p className="text-6xl" aria-hidden>
          🎁❄️
        </p>
        <h1 className="mt-6 font-display text-4xl italic text-snow">This surprise has melted away</h1>
        <p className="mt-3 text-sm leading-relaxed text-champagne/75">
          We couldn&apos;t find that card. The link might be missing a letter. Ask the sender to share it again, or make one of your own.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/#create" className="btn-glow">
            Make a card
          </Link>
          <Link href="/" className="btn-ghost">
            Go to the homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
