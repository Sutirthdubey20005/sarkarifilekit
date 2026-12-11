import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Disclaimer & Non-Affiliation Notice",
    description:
      "Independent student utility disclaimer and non-affiliation notice for SarkariFileKit.",
    path: "/disclaimer",
  });
}

export default function DisclaimerPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Disclaimer &amp; Non-Affiliation Notice
        </h1>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 font-semibold text-amber-950">
            SarkariFileKit is an independent student utility tool and is not
            affiliated with UPSC, SSC, NTA, IBPS, or any Government of India
            body.
          </div>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              Accuracy of Exam Presets
            </h2>
            <p>
              Exam dimensions, file-size limits, and document rules are compiled
              from publicly available official exam notifications and
              information bulletins. Conducting bodies occasionally update upload
              guidelines mid-cycle or require live webcam capture directly on
              their portals.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              Candidate Responsibility
            </h2>
            <p>
              Always cross-check your final files against the official
              notification and portal preview before submitting any exam
              application. SarkariFileKit provides formatting and validation
              helpers &ldquo;as is&rdquo; without warranty of application
              acceptance.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
