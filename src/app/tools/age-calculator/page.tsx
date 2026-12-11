import type { Metadata } from "next";
import { AgeCalculatorWidget } from "@/components/AgeCalculatorWidget";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Exam Age Calculator (Years, Months, Days) — Exact Cutoff Date",
    description:
      "Calculate your exact age in years, months, and days as on UPSC, SSC, BPSC, CSBC, IBPS, or NTA exam cutoff dates cleanly in your browser.",
    path: "/tools/age-calculator",
  });
}

export default function AgeCalculatorPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          Leap-Year Accurate • Offline
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Exact Exam Age Calculator
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Check your exact age in years, months, and days against official
          notification cutoff dates (01-01-2026, 01-08-2026, or custom date).
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
          <AgeCalculatorWidget />
        </div>
      </div>
    </div>
  );
}
