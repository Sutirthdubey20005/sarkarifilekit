import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { EXAM_PRESETS } from "@/data/exams";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "SarkariFileKit — Every File. Every Form. Ready.",
    description:
      "Free 100% browser-local photo resizer, signature paper whitener, PDF compressor, and e-Aadhaar PDF unlocker for UPSC, SSC CGL, NEET, JEE, IBPS, GATE, CUET & RRB 2026 forms.",
    path: "/",
    absoluteTitle: true,
    keywords: [
      "sarkari photo resizer",
      "ssc cgl signature resizer",
      "upsc photo name date strip",
      "compress pdf to 300 kb",
      "unlock aadhaar pdf online",
      "SarkariFileKit",
    ],
  });
}

const HOME_FAQS = [
  {
    question: "Are my photos, signatures, or Aadhaar PDFs uploaded to a server?",
    answer:
      "No. Every tool on SarkariFileKit runs 100% locally inside your browser using HTML5 Canvas, Pica, pdf-lib, PDF.js, and JSZip. Zero files ever leave your device.",
  },
  {
    question: "Which 2026 Indian competitive exams have built-in presets?",
    answer:
      "SarkariFileKit includes verified 2026 presets for UPSC CSE, SSC CGL, NEET UG, JEE Main, IBPS PO / Clerk, GATE, CUET UG, and RRB NTPC / Group D.",
  },
  {
    question: "Can I add a Name and Date of Photograph (DOP) strip automatically?",
    answer:
      "Yes. Both the Exam Pack Builder (when required, such as UPSC CSE and NEET UG) and the Photo Resizer Studio automatically reserve a crisp white bottom strip with centered bold Name and DOP text.",
  },
  {
    question: "How does SarkariFileKit hit exact KB ranges like 10–20 KB?",
    answer:
      "Our client-side image engine runs an 8-step binary search over JPEG/WebP quality and validates the exact output byte count without padding fake bytes.",
  },
] as const;

const QUICK_TOOLS = [
  {
    href: "/tools/photo-resizer",
    title: "Photo Resizer",
    badge: "px / cm / mm",
    description:
      "Crop and compress passport photos to exact KB limits with optional Name & DOP strip.",
  },
  {
    href: "/tools/signature-resizer",
    title: "Signature Cleaner",
    badge: "Paper Whitener",
    description:
      "Remove notebook grey shadows, sharpen ink contrast, and hit 10–20 KB portal limits.",
  },
  {
    href: "/tools/pdf-tools#compress",
    title: "Compress PDF to KB",
    badge: "100–500 KB",
    description:
      "Shrink oversized certificates & mark sheets locally until they pass portal KB caps.",
  },
  {
    href: "/tools/pdf-tools#unlock",
    title: "Unlock Aadhaar PDF",
    badge: "Zero Uploads",
    description:
      "Remove password protection from e-Aadhaar or DigiLocker PDFs right inside your browser.",
  },
  {
    href: "/tools/pdf-tools#images-to-pdf",
    title: "Images to PDF",
    badge: "A4 / Original",
    description:
      "Combine JPG, PNG, or WebP scans into a single clean, ordered PDF document.",
  },
] as const;

const STEPS = [
  {
    step: "1",
    title: "Select Exam",
    description:
      "Pick your 2026 exam preset (UPSC, SSC, NTA, IBPS, GATE, RRB) with pre-checked pixel and KB rules.",
  },
  {
    step: "2",
    title: "Upload Raw Photos/PDFs",
    description:
      "Crop photos, whiten signatures, add Name & DOP strips, or compress PDFs — 100% on your device.",
  },
  {
    step: "3",
    title: "Download Verified ZIP Pack",
    description:
      "Confirm every document shows PASS in emerald green, then download one tidy .ZIP with exact filenames.",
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
      "100% private client-side photo resizer, signature cleaner, and PDF preparation toolkit for Indian competitive exams.",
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd data={webAppJsonLd} />
      <JsonLd data={faqJsonLd} />

      {/* Hero Section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
            <span className="h-2 w-2 rounded-full bg-[#059669]" />
            2026 Exam Presets Ready • Zero Server Uploads
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Every File. Every Form. Ready.
          </h1>

          <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
            Prepare exact-KB passport photos, clean scanned signatures, and
            portal-ready PDFs for UPSC, SSC, NTA, IBPS, GATE, and RRB forms —
            processed strictly inside your browser.
          </p>

          <div className="flex flex-col gap-3 pt-1 sm:flex-row">
            <Link
              href="/exams/upsc-cse"
              className="inline-flex items-center justify-center rounded-lg bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#1E40AF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
            >
              Launch 1-Click Exam Pack Builder
            </Link>
            <Link
              href="/tools/photo-resizer"
              className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
            >
              Open Photo &amp; Signature Studio
            </Link>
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
              Instant 2026 Exam Pack Selector
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Jump directly to verified dimensions, KB rules, and 1-click ZIP
              bundling.
            </p>
          </div>
          <Link
            href="/exams"
            className="text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            View all exams →
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {EXAM_PRESETS.map((exam) => (
            <Link
              key={exam.slug}
              href={`/exams/${exam.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition-all hover:border-blue-300 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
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

                <h3 className="mt-2.5 text-base font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                  {exam.shortName}
                </h3>
                <p className="mt-1 line-clamp-1 text-xs text-slate-500">
                  {exam.authority}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                <span className="text-slate-600">
                  {exam.documents.length} document
                  {exam.documents.length > 1 ? "s" : ""}
                </span>
                <span className="font-semibold text-[#1D4ED8]">
                  Build Pack →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Quick Tool Cards */}
      <section aria-labelledby="quick-tools-heading" className="mt-12">
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="quick-tools-heading"
            className="text-xl font-bold tracking-tight text-slate-900"
          >
            Quick Student Utilities
          </h2>
          <span className="text-xs font-semibold text-[#059669]">
            100% Client-Side
          </span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_TOOLS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:border-blue-300 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#1D4ED8]">
                    {tool.title}
                  </h3>
                  <span className="shrink-0 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#059669]">
                    {tool.badge}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {tool.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center text-xs font-semibold text-[#1D4ED8]">
                Open tool →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3-Step Visual Explainer */}
      <section
        aria-labelledby="how-it-works-heading"
        className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2
          id="how-it-works-heading"
          className="text-xl font-bold tracking-tight text-slate-900"
        >
          How SarkariFileKit Works in 3 Steps
        </h2>

        <div className="mt-6 grid gap-6 md:grid-cols-3">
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
        className="mt-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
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
