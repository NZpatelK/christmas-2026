"use client";

import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="grid min-h-[100svh] place-items-center bg-night px-6 text-center">
      <div className="max-w-md">
        <p className="text-6xl" aria-hidden>
          🎄
        </p>
        <h1 className="mt-6 font-display text-4xl italic text-snow">The elves tripped over a cable</h1>
        <p className="mt-3 text-sm leading-relaxed text-champagne/75">Something went wrong loading this page. Please try again.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="btn-glow">
            Try again
          </button>
          <Link href="/" className="btn-ghost">
            Go to the homepage
          </Link>
        </div>
      </div>
    </main>
  );
}
