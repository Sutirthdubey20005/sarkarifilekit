import type { Metadata } from "next";
import { ImageStudioClient } from "@/components/ImageStudioClient";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Signature Cleaner & Resizer (10–20 KB Paper Whitener)",
    description:
      "Remove grey paper shadows, darken ink strokes cleanly, and resize signatures to exact exam KB limits 100% locally.",
    path: "/tools/signature-resizer",
  });
}

export default function SignatureResizerToolPage() {
  return (
    <>
      <ImageStudioClient defaultMode="signature" />
      <section
        aria-labelledby="sig-guide-heading"
        className="mx-auto max-w-6xl px-4 pb-12 sm:px-6"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2
            id="sig-guide-heading"
            className="text-lg font-bold tracking-tight text-slate-900"
          >
            How to Clean &amp; Resize Exam Signatures
          </h2>
          <ol className="mt-4 grid gap-4 text-sm leading-relaxed text-slate-600 md:grid-cols-3">
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="block text-slate-900">
                1. Sign on Unruled White Paper
              </strong>
              Use black or dark blue ink in running handwriting (SSC, IBPS, and
              RRB reject ALL-CAPS signatures). Capture in good daylight.
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="block text-slate-900">
                2. Tune Paper Whitener Threshold
              </strong>
              Keep the Signature Paper Whitener enabled and slide the luminance
              threshold (120–220) to remove grey phone shadows while keeping crisp
              ink edges.
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="block text-slate-900">
                3. Hit 10–20 KB or 30–49 KB
              </strong>
              Select Signature 4×2 cm (10–20 KB) for SSC/IBPS or set custom
              dimensions and KB bounds, then verify the emerald PASS badge.
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
