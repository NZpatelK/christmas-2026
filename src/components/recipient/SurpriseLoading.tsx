export function SurpriseLoading() {
  return (
    <div className="relative z-10 grid h-[100svh] place-items-center px-6 text-center" role="status">
      <div>
        <p className="animate-bounce text-6xl" aria-hidden>
          🎁
        </p>
        <p className="mt-5 font-display text-2xl italic text-champagne">Wrapping your surprise…</p>
      </div>
    </div>
  );
}
