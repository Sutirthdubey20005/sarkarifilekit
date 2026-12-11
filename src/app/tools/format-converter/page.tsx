import type { Metadata } from "next";
import { FormatConverterClient } from "@/components/FormatConverterClient";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Image Format Converter (JPG to PNG, PNG to JPG, WebP)",
    description:
      "Batch convert up to 30 images between JPG, PNG, and WebP locally in your browser with optional KB size limits.",
    path: "/tools/format-converter",
  });
}

export default function FormatConverterPage() {
  return <FormatConverterClient />;
}
