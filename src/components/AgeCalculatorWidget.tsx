"use client";

import { useState } from "react";
import { calculateExactAge, type ExactAgeResult } from "@/lib/age-calculator";

interface AgeCalculatorWidgetProps {
  compact?: boolean;
}

const CUTOFF_PRESETS = [
  { label: "01-01-2026", value: "2026-01-01" },
  { label: "01-08-2026", value: "2026-08-01" },
  { label: "11-12-2026", value: "2026-12-11" },
] as const;

export function AgeCalculatorWidget({
  compact = false,
}: AgeCalculatorWidgetProps) {
  const [dob, setDob] = useState<string>("2001-05-15");
  const [targetDate, setTargetDate] = useState<string>("2026-12-11");
  const [result, setResult] = useState<ExactAgeResult | null>(() => {
    try {
      return calculateExactAge("2001-05-15", "2026-12-11");
    } catch {
      return null;
    }
  });
  const [error, setError] = useState<string | null>(null);

  const handleCalculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      const computed = calculateExactAge(dob, targetDate);
      setResult(computed);
      setError(null);
    } catch (err) {
      setResult(null);
      setError(
        err instanceof Error ? err.message : "Could not calculate exact age."
      );
    }
  };

  return (
    <form
      onSubmit={handleCalculate}
      className="flex h-full flex-col justify-between space-y-4"
    >
      <div className="space-y-3.5">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Date of Birth
          </span>
          <input
            type="date"
            value={dob}
            onChange={(e) => setDob(e.target.value)}
            required
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <div className="space-y-1.5">
          <label className="block space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              Age As On (Target Date)
            </span>
            <input
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              required
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {CUTOFF_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setTargetDate(preset.value)}
                className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  targetDate === preset.value
                    ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8]"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#059669] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] focus-visible:ring-offset-2"
        >
          Calculate Exact Age
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-800">
          {error}
        </p>
      )}

      {result && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
            Exact Age on {result.targetFormatted}
          </p>
          <div className="mt-2 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-emerald-200 bg-white py-2">
              <div className="font-mono text-lg font-bold text-slate-900">
                {result.years}
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                Years
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-white py-2">
              <div className="font-mono text-lg font-bold text-slate-900">
                {result.months}
              </div>
              <div className="text-[11px] font-medium text-slate-500">
                Months
              </div>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-white py-2">
              <div className="font-mono text-lg font-bold text-slate-900">
                {result.days}
              </div>
              <div className="text-[11px] font-medium text-slate-500">Days</div>
            </div>
          </div>

          {!compact && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-emerald-200/80 pt-2.5 text-xs text-emerald-950">
              <span>
                Total: <strong>{result.totalDays.toLocaleString()}</strong> days
                ({result.totalWeeks.toLocaleString()} weeks)
              </span>
              <span>
                <strong>{result.totalMonths}</strong> months
              </span>
            </div>
          )}
        </div>
      )}
    </form>
  );
}
