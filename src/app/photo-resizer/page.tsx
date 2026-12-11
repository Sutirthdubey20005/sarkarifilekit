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

export default function PhotoResizerAliasPage() {
  return <ImageStudioClient defaultMode="photo" />;
}
