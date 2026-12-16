interface Props {
  progress: number;
  leaving?: boolean;
  error?: string | null;
}

/** Full-screen start screen with a progress bar for the textures. */
export function LoadingScreen({ progress, leaving = false, error = null }: Props) {
  const pct = Math.round(Math.min(Math.max(progress, 0), 100));
  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-space px-6 text-center transition-opacity duration-700 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        aria-hidden="true"
        className="mb-8 size-16 rounded-full bg-[radial-gradient(circle_at_42%_40%,#fff6d8,#ffd27a_28%,#ff9a2a_62%,#c2410c)] shadow-[0_0_60px_18px_rgba(255,160,60,0.35)]"
      />
      <h1 className="font-display text-3xl font-semibold tracking-wide">Solar System</h1>
      {error ? (
        <p className="mt-3 max-w-sm text-base leading-relaxed text-mist">{error}</p>
      ) : (
        <>
          <p className="mt-2 text-sm text-dust">Loading the planets… {pct}%</p>
          <div className="mt-5 h-1 w-56 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-sunlight transition-[width] duration-300" style={{ width: `${pct}%` }} />
          </div>
        </>
      )}
    </div>
  );
}
