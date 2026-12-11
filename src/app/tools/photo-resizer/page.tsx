import type { Metadata } from "next";
import { ImageStudioClient } from "@/components/ImageStudioClient";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Photo Resizer Studio (20 KB, 50 KB, Passport 3.5×4.5 cm)",
    description:
      "Crop and resize passport photos by px, cm, or mm with custom DPI, Name & DOP strip, and exact KB limits locally in your browser.",
    path: "/tools/photo-resizer",
  });
}

export default function PhotoResizerToolPage() {
  return (
    <>
      <ImageStudioClient defaultMode="photo" />
      <section
        aria-labelledby="photo-guide-heading"
        className="mx-auto max-w-6xl px-4 pb-12 sm:px-6"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
          <h2
            id="photo-guide-heading"
            className="text-lg font-bold tracking-tight text-slate-900"
          >
            How to Resize Exam Photos &amp; Add Name / DOP Strip
          </h2>
          <ol className="mt-4 grid gap-4 text-sm leading-relaxed text-slate-600 md:grid-cols-3">
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="block text-slate-900">
                1. Pick Preset or Dimensions
              </strong>
              Choose a quick preset (20 KB, 50 KB, 100 KB, 200 KB, or Passport
              3.5×4.5 cm) or enter exact px, cm, or mm dimensions with 100/200/300
              DPI.
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="block text-slate-900">
                2. Crop &amp; Add Name/DOP
              </strong>
              Frame your face cleanly with the interactive cropper. For UPSC or
              NEET forms, enter your Name and Date of Photograph (DOP) to add the
              white bottom strip automatically.
            </li>
            <li className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <strong className="block text-slate-900">
                3. Verify PASS Badge &amp; Download
              </strong>
              Our browser engine binary-searches JPEG quality without padding
              fake bytes and confirms your exact KB and pixel dimensions before
              download.
            </li>
          </ol>
        </div>
      </section>
    </>
  );
}
