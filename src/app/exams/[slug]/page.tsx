import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExamPackBuilderClient } from "@/components/ExamPackBuilderClient";
import { JsonLd } from "@/components/JsonLd";
import { EXAM_PRESETS, getExamPresetBySlug } from "@/data/exams";
import type { ExamPreset } from "@/data/schema";
import { buildPageMetadata, SITE_URL } from "@/lib/seo";

function buildExamSeoTitle(exam: ExamPreset): string {
  const sig = exam.documents.find((d) => d.type === "signature");
  const photo = exam.documents.find((d) => d.type === "image");

  if (exam.slug === "ssc-cgl" && sig) {
    return `SSC CGL ${exam.cycle} Photo & Signature Resizer (${sig.minKB}-${sig.maxKB} KB) | SarkariFileKit`;
  }

  if (photo && sig) {
    const minKB = Math.min(photo.minKB, sig.minKB);
    const maxKB = Math.max(photo.maxKB, sig.maxKB);
    return `${exam.shortName} Photo & Signature Resizer (${minKB}-${maxKB} KB) | SarkariFileKit`;
  }

  if (sig) {
    return `${exam.shortName} Photo & Signature Resizer (${sig.minKB}-${sig.maxKB} KB) | SarkariFileKit`;
  }

  return `${exam.shortName} Document Pack Builder | SarkariFileKit`;
}

function buildExamFaqs(exam: ExamPreset) {
  const docSummary = exam.documents
    .map((d) => `${d.label} (${d.minKB}–${d.maxKB} KB)`)
    .join(", ");

  return [
    {
      question: `What are the file size limits for ${exam.shortName}?`,
      answer: `For ${exam.name}, the verified upload requirements include: ${docSummary}. Always verify the latest ${exam.authority} portal notice before final submission.`,
    },
    {
      question: `Does ${exam.shortName} require a live webcam photograph?`,
      answer: exam.livePhotoRequired
        ? `Yes. ${exam.authority} enforces live webcam photograph capture on its portal. Do not rely on uploading a pre-clicked selfie where live capture is mandated.`
        : `No live webcam capture is mandated for ${exam.shortName}; candidates upload a compliant passport-style photograph prepared to the official pixel and KB limits.`,
    },
    {
      question: `Are my ${exam.shortName} files uploaded anywhere?`,
      answer:
        "No. All photo cropping, signature paper whitening, PDF compression, and ZIP bundling run 100% locally in your browser with zero server uploads.",
    },
  ];
}

export function generateStaticParams() {
  return EXAM_PRESETS.map((exam) => ({
    slug: exam.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExamPresetBySlug(slug);
  if (!exam) {
    return { title: "Exam Not Found" };
  }

  const title = buildExamSeoTitle(exam);
  const docNames = exam.documents.map((d) => d.label).join(", ");
  const description = `Prepare ${exam.name} (${exam.authority}) files locally in your browser: ${docNames}. Verified ${exam.cycle} presets with 1-click ZIP download and zero server uploads.`;

  return buildPageMetadata({
    title,
    description,
    path: `/exams/${exam.slug}`,
    absoluteTitle: true,
    keywords: [
      exam.shortName,
      `${exam.shortName} photo resizer`,
      `${exam.shortName} signature size`,
      exam.authority,
      "SarkariFileKit",
    ],
  });
}

export default async function ExamSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const exam = getExamPresetBySlug(slug);

  if (!exam) {
    notFound();
  }

  const faqs = buildExamFaqs(exam);
  const pageUrl = `${SITE_URL}/exams/${exam.slug}`;

  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${exam.shortName} File & Photo Builder — SarkariFileKit`,
    url: pageUrl,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (Web Browser)",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "INR",
    },
    description: `Client-side photo, signature, and PDF formatter for ${exam.name} (${exam.authority}).`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return (
    <>
      <JsonLd data={webAppJsonLd} />
      <JsonLd data={faqJsonLd} />
      <ExamPackBuilderClient exam={exam} />

      <section
        aria-labelledby="exam-faq-heading"
        className="mx-auto max-w-5xl px-4 pb-28 sm:px-6"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2
            id="exam-faq-heading"
            className="text-lg font-bold tracking-tight text-slate-900"
          >
            {exam.shortName} Upload Rules — Quick FAQ
          </h2>
          <dl className="mt-4 space-y-3">
            {faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-xl border border-slate-200 bg-slate-50 p-4"
              >
                <dt className="text-sm font-bold text-slate-900">
                  {faq.question}
                </dt>
                <dd className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {faq.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
