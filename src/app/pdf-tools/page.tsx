import type { Metadata } from "next";
import { PdfToolkitClient } from "@/components/PdfToolkitClient";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "PDF Tools — Compress to KB, Images to PDF, Merge & Unlock Aadhaar",
    description:
      "Compress PDFs to 100–500 KB, convert images to PDF, merge documents, and unlock password-protected e-Aadhaar PDFs locally in your browser.",
    path: "/tools/pdf-tools",
  });
}

export default function PdfToolsAliasPage() {
  return <PdfToolkitClient />;
}
