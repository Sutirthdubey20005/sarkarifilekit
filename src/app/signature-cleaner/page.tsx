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

export default function SignatureCleanerAliasPage() {
  return <ImageStudioClient defaultMode="signature" />;
}
