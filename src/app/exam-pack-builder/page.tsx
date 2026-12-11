import type { Metadata } from "next";
import Link from "next/link";
import { EXAM_PRESETS } from "@/data/exams";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "1-Click Exam Pack Builder (2026 Presets)",
    description:
      "Select your 2026 competitive exam to crop photos, clean signatures, compress PDFs, and download a verified ZIP pack locally.",
    path: "/exam-pack-builder",
  });
}

export default function ExamPackBuilderIndexPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          1-Click Exam Pack Builder
        </span>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Select an Exam Preset
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Pick your 2026 exam below to open its interactive checklist, cropper,
          validator, and 1-click ZIP pack builder.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_PRESETS.map((exam) => (
            <Link
              key={exam.slug}
              href={`/exams/${exam.slug}`}
              className="group rounded-xl border border-slate-200 bg-slate-50 p-4 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs"
            >
              <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                {exam.cycle}
              </span>
              <h2 className="mt-2 text-base font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                {exam.shortName}
              </h2>
              <p className="mt-1 text-xs text-slate-500">{exam.authority}</p>
              <p className="mt-3 text-xs font-semibold text-[#1D4ED8]">
                Open Builder →
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
