import type { Metadata } from "next";
import Link from "next/link";
import { EXAM_PRESETS } from "@/data/exams";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "2026 Exam File Presets Directory (UPSC, SSC, NTA, IBPS, GATE, RRB)",
    description:
      "Browse verified 2026 document dimensions, KB limits, and live photo rules for UPSC CSE, SSC CGL, NEET UG, JEE Main, IBPS PO, GATE, CUET UG, and RRB NTPC.",
    path: "/exams",
  });
}

export default function ExamsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          Verified 2026 Presets
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          2026 Exam File Presets
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
          Select an exam to launch the 1-Click Exam Pack Builder with pre-filled
          dimensions, KB limits, signature rules, and official portal warnings.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {EXAM_PRESETS.map((exam) => (
            <Link
              key={exam.slug}
              href={`/exams/${exam.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-5 transition-all hover:border-blue-300 hover:bg-white hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8]">
                    {exam.cycle}
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">
                    Verified {exam.lastVerified}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                  {exam.name}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{exam.authority}</p>

                {exam.livePhotoRequired && (
                  <p className="mt-2.5 inline-block rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                    ⚠ Live Webcam Photo Required
                  </p>
                )}

                <ul className="mt-3 space-y-1 text-xs text-slate-600">
                  {exam.documents.map((doc) => (
                    <li key={doc.id} className="flex justify-between gap-2">
                      <span className="truncate">{doc.label}</span>
                      <span className="shrink-0 font-mono text-slate-700">
                        {doc.minKB}–{doc.maxKB} KB
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <span className="mt-4 inline-flex items-center text-xs font-semibold text-[#1D4ED8]">
                Open Exam Pack Builder →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
