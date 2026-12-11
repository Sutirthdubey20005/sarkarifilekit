interface ValidationBadgeProps {
  passed: boolean;
  finalKB: number;
  width?: number;
  height?: number;
  format?: string;
  warning?: string;
}

function formatLabel(format?: string): string {
  if (!format) return "";
  if (format === "image/jpeg") return "JPG";
  if (format === "image/png") return "PNG";
  if (format === "image/webp") return "WebP";
  if (format === "application/pdf") return "PDF";
  return format.toUpperCase();
}

export function ValidationBadge({
  passed,
  finalKB,
  width,
  height,
  format,
  warning,
}: ValidationBadgeProps) {
  const fmt = formatLabel(format);

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold tracking-wide ${
            passed
              ? "border-emerald-200 bg-emerald-50 text-[#059669]"
              : "border-amber-300 bg-amber-50 text-amber-800"
          }`}
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              passed ? "bg-[#059669]" : "bg-amber-500"
            }`}
          />
          {passed ? "PASS" : "ADJUST"}
        </span>

        <span className="font-mono text-xs font-semibold text-slate-800">
          {finalKB.toFixed(1)} KB
        </span>

        {width !== undefined && height !== undefined && (
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-700">
            {width} × {height} px
          </span>
        )}

        {fmt && (
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
            {fmt}
          </span>
        )}
      </div>

      {warning && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900">
          {warning}
        </p>
      )}
    </div>
  );
}
