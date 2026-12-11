import type { Metadata } from "next";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Privacy Policy — 100% Browser-Local Processing",
    description:
      "SarkariFileKit processes your exam photos, signatures, Aadhaar PDFs, and certificates strictly in your browser with zero server uploads.",
    path: "/privacy",
  });
}

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#059669]">
          100% Client-Side • Zero Server Uploads
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Privacy Policy
        </h1>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              1. Your Files Never Leave Your Device
            </h2>
            <p>
              SarkariFileKit is deployed as a 100% static web application. Every
              operation — cropping photos, whitening signatures, compressing
              PDFs, unlocking e-Aadhaar documents, and bundling ZIP packs — runs
              exclusively inside your browser&apos;s local memory using HTML5
              Canvas, WebAssembly/Pica, pdf-lib, PDF.js, and JSZip.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              2. No Upload Endpoints, No File Retention
            </h2>
            <p>
              SarkariFileKit has no backend server that receives, inspects,
              logs, or stores your photographs, signatures, passwords, or
              identity documents. When you refresh or close your tab (or click{" "}
              <strong className="text-slate-800">
                Reset &amp; Next Candidate
              </strong>
              ), all in-memory object URLs are cleared immediately.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-900">
              3. Static Assets &amp; Browser Workers
            </h2>
            <p>
              When using PDF tools, your browser fetches the standard open-source{" "}
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-xs">
                pdfjs-dist
              </code>{" "}
              worker script from unpkg CDN to parse PDFs locally. Your PDF bytes
              and passwords are never transmitted over the network.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
