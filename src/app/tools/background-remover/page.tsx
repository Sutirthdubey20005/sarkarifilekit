import type { Metadata } from "next";
import { BackgroundRemoverClient } from "@/components/BackgroundRemoverClient";
import { buildPageMetadata } from "@/lib/seo";

export function generateMetadata(): Metadata {
  return buildPageMetadata({
    title: "Background Remover — White BG & Paper Shadow Cleaner",
    description:
      "Convert photo backgrounds to clean white or remove grey paper shadows from scanned signatures & documents 100% locally in your browser.",
    path: "/tools/background-remover",
  });
}

export default function BackgroundRemoverPage() {
  return <BackgroundRemoverClient />;
}
