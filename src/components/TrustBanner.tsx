export function TrustBanner() {
  return (
    <div
      role="status"
      aria-label="Privacy guarantee"
      className="border-b border-emerald-200 bg-emerald-50/90 px-4 py-2.5 sm:px-6"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 text-center text-xs font-medium text-emerald-950 sm:text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#059669] px-2.5 py-0.5 text-xs font-semibold text-white shadow-xs">
          <svg
            aria-hidden="true"
            className="h-3.5 w-3.5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          Verified Local Processing
        </span>
        <span className="font-semibold text-emerald-900">
          100% Private — Files stay on your device. Zero server uploads.
        </span>
      </div>
    </div>
  );
}
