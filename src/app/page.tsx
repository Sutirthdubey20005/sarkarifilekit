import type { Metadata } from "next";
import Link from "next/link";
import { AgeCalculatorWidget } from "@/components/AgeCalculatorWidget";
import { JsonLd } from "@/components/JsonLd";
import { EXAM_PRESETS } from "@/data/exams";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "SarkariFileKit — Every File. Every Form. Ready.",
    description:
      "Free 100% browser-local photo resizer, background remover, format converter, signature whitener, PDF compressor/extractor/unlocker, and exact age calculator for UPSC, SSC, BPSC, CSBC, NTA, IBPS, GATE & RRB 2026 forms.",
    path: "/",
    absoluteTitle: true,
    keywords: [
      "sarkari photo resizer",
      "ssc cgl signature resizer",
      "bpsc csbc photo resizer",
      "pdf to jpg extractor",
      "unlock aadhaar pdf online",
      "exam age calculator",
      "SarkariFileKit",
    ],
  });
}

const PDF_MANAGEMENT_TOOLS = [
  {
    href: "/tools/pdf-tools#compress",
    title: "PDF Compressor",
    subtitle: "STRICT KB CONTROL",
    accent: "bg-rose-50 text-rose-600 border-rose-200",
    icon: (
      <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
    ),
  },
  {
    href: "/tools/pdf-tools#images-to-pdf",
    title: "Document Merger",
    subtitle: "MERGE UP TO 30 PHOTOS & PDFS",
    accent: "bg-indigo-50 text-indigo-600 border-indigo-200",
    icon: (
      <path d="M12 5v14M5 12h14" />
    ),
  },
  {
    href: "/tools/pdf-tools#pdf-to-image",
    title: "PDF ↔ Image",
    subtitle: "IMAGE TO PDF / EXTRACT JPG",
    accent: "bg-emerald-50 text-[#059669] border-emerald-200",
    icon: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
      </>
    ),
  },
  {
    href: "/tools/pdf-tools#unlock",
    title: "Unlock PDF",
    subtitle: "REMOVE DOCUMENT PASSWORD",
    accent: "bg-sky-50 text-sky-600 border-sky-200",
    icon: (
      <>
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 9.9-1" />
      </>
    ),
  },
] as const;

const PHOTO_ENGINE_TOOLS = [
  {
    href: "/tools/photo-resizer",
    title: "Photo Resizer",
    subtitle: "UPSC, SSC, BPSC, CSBC TEMPLATES",
    accent: "bg-blue-50 text-[#1D4ED8] border-blue-200",
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <polyline points="21 15 16 10 5 21" />
      </>
    ),
  },
  {
    href: "/tools/format-converter",
    title: "Format Converter",
    subtitle: "JPG TO PNG / PNG TO JPG",
    accent: "bg-cyan-50 text-cyan-700 border-cyan-200",
    icon: (
      <>
        <polyline points="17 1 21 5 17 9" />
        <path d="M3 11V9a4 4 0 0 1 4-4h14" />
        <polyline points="7 23 3 19 7 15" />
        <path d="M21 13v2a4 4 0 0 1-4 4H3" />
      </>
    ),
  },
  {
    href: "/tools/background-remover",
    title: "Background Remover",
    subtitle: "WHITE BG / CLEAN SHADOW",
    accent: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200",
    icon: (
      <>
        <path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08" />
        <path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z" />
      </>
    ),
  },
  {
    href: "/tools/signature-resizer",
    title: "Photo & Sign Cropper",
    subtitle: "PASSPORT & CUSTOM RATIOS",
    accent: "bg-amber-50 text-amber-700 border-amber-200",
    icon: (
      <>
        <path d="M6.13 1 6 16a2 2 0 0 0 2 2h15" />
        <path d="M1 6.13 16 6a2 2 0 0 1 2 2v15" />
      </>
    ),
  },
] as const;

const HOME_FAQS = [
  {
    question: "Are my photos, signatures, or Aadhaar PDFs uploaded to a server?",
    answer:
      "No. Every tool on SarkariFileKit runs 100% locally inside your browser RAM using HTML5 Canvas, Pica, pdf-lib, PDF.js, and JSZip. Zero files ever leave your device.",
  },
  {
    question: "Which 2026 competitive exams have built-in presets?",
    answer:
      "SarkariFileKit includes verified 2026 presets for UPSC CSE, SSC CGL, NEET UG, JEE Main, IBPS PO / Clerk, GATE, CUET UG, RRB NTPC / Group D, BPSC, and CSBC Bihar Police.",
  },
  {
    question: "Can I extract JPG pages from a PDF or merge up to 30 photos?",
    answer:
      "Yes. Our PDF Toolkit supports bidirectional PDF ↔ Image conversion (combining up to 30 photos into one PDF and extracting PDF pages into JPG/PNG or a ZIP bundle).",
  },
  {
    question: "How accurate is the Exam Age Calculator?",
    answer:
      "It performs leap-year-accurate UTC calendar arithmetic to compute your exact age in Years, Months, and Days against any exam cutoff date.",
  },
] as const;

const STEPS = [
  {
    step: "1",
    title: "Pick Exam or Tool",
    description:
      "Choose a 2026 exam preset (UPSC, SSC, BPSC, CSBC, NTA, IBPS, GATE, RRB) or jump straight into any PDF, Photo, or Age tool.",
  },
  {
    step: "2",
    title: "Process in Browser RAM",
    description:
      "Crop to passport/custom ratios, whiten paper shadows, remove backgrounds, or compress/unlock PDFs — 100% on your device.",
  },
  {
    step: "3",
    title: "Verify PASS & Download",
    description:
      "Confirm exact pixel dimensions and KB limits show an emerald PASS badge, then download individual files or one verified .ZIP pack.",
  },
] as const;

export default function HomePage() {
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "SarkariFileKit",
    url: SITE_URL,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    browserRequirements: "Requires JavaScript and HTML5 Canvas",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    description:
      "100% private client-side photo resizer, background remover, format converter, PDF toolkit, and age calculator for Indian competitive exams.",
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd data={webAppJsonLd} />
      <JsonLd data={faqJsonLd} />

      {/* Compact Organized Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
              <span className="h-2 w-2 rounded-full bg-[#059669]" />
              Zero-Trace Browser RAM Engine • 2026 Presets Ready
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Every File. Every Form. Ready.
            </h1>

            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              All-in-one workspace for Indian exam forms: resize photos, remove
              backgrounds, clean signatures, compress or unlock PDFs, and check
              exact eligibility age — without uploading a single byte.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row lg:flex-col lg:shrink-0">
            <Link
              href="/exam-pack-builder"
              className="inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF]"
            >
              1-Click Exam Pack Builder
            </Link>
            <Link
              href="/exams"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Browse All 10 Exam Presets
            </Link>
          </div>
        </div>
      </section>

      {/* Organized 3-Column Utility Workbench */}
      <section
        aria-labelledby="workbench-heading"
        className="mt-8 grid gap-6 lg:grid-cols-3"
      >
        <h2 id="workbench-heading" className="sr-only">
          SarkariFileKit Tools Workbench
        </h2>

        {/* Column 1: PDF Management */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-rose-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                PDF Management
              </h3>
            </div>
            <Link
              href="/tools/pdf-tools"
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Open All →
            </Link>
          </div>

          <div className="space-y-3">
            {PDF_MANAGEMENT_TOOLS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${item.accent}`}
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {item.icon}
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                    {item.title}
                  </div>
                  <div className="truncate text-[11px] font-semibold tracking-wide text-slate-500">
                    {item.subtitle}
                  </div>
                </div>
                <span className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D4ED8]">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Column 2: Photo Engine */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-[#1D4ED8]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Photo Engine
              </h3>
            </div>
            <Link
              href="/tools/photo-resizer"
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Studio →
            </Link>
          </div>

          <div className="space-y-3">
            {PHOTO_ENGINE_TOOLS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex items-center gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-all hover:border-blue-300 hover:bg-white hover:shadow-xs"
              >
                <span
                  aria-hidden="true"
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${item.accent}`}
                >
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {item.icon}
                  </svg>
                </span>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                    {item.title}
                  </div>
                  <div className="truncate text-[11px] font-semibold tracking-wide text-slate-500">
                    {item.subtitle}
                  </div>
                </div>
                <span className="text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-[#1D4ED8]">
                  →
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Column 3: Age Calculator */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-[#059669]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Age Calculator
              </h3>
            </div>
            <Link
              href="/tools/age-calculator"
              className="text-xs font-semibold text-[#1D4ED8] hover:underline"
            >
              Full View →
            </Link>
          </div>

          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <AgeCalculatorWidget compact />
          </div>
        </div>
      </section>

      {/* Instant Exam Quick-Selector Grid */}
      <section aria-labelledby="exam-selector-heading" className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="exam-selector-heading"
              className="text-xl font-bold tracking-tight text-slate-900"
            >
              2026 Exam Pack Templates (1-Click ZIP)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Select an exam to auto-load official dimensions, KB limits, and
              portal warnings.
            </p>
          </div>
          <Link
            href="/exams"
            className="text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            View full directory →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {EXAM_PRESETS.map((exam) => (
            <Link
              key={exam.slug}
              href={`/exams/${exam.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-blue-300 hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8]">
                    {exam.cycle}
                  </span>
                  {exam.livePhotoRequired ? (
                    <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                      Live Photo
                    </span>
                  ) : (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-[#059669]">
                      Verified
                    </span>
                  )}
                </div>

                <h3 className="mt-2.5 text-sm font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                  {exam.shortName}
                </h3>
                <p className="mt-1 line-clamp-1 text-[11px] text-slate-500">
                  {exam.authority}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-xs">
                <span className="text-slate-600">
                  {exam.documents.length} file
                  {exam.documents.length > 1 ? "s" : ""}
                </span>
                <span className="font-semibold text-[#1D4ED8]">Open →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3-Step Visual Explainer */}
      <section
        aria-labelledby="how-it-works-heading"
        className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="how-it-works-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          How SarkariFileKit Works in 3 Steps
        </h2>

        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-slate-50 p-5"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#1D4ED8] text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="text-base font-bold text-slate-900">
                  {item.title}
                </h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ Section matching FAQPage JSON-LD */}
      <section
        aria-labelledby="home-faq-heading"
        className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="home-faq-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          Frequently Asked Questions
        </h2>
        <dl className="mt-5 grid gap-4 md:grid-cols-2">
          {HOME_FAQS.map((faq) => (
            <div
              key={faq.question}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <dt className="text-sm font-bold text-slate-900">
                {faq.question}
              </dt>
              <dd className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                {faq.answer}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
