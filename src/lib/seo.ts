import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://sarkarifilekit.vercel.app"
).replace(/\/+$/, "");

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
  keywords?: string[];
}

export function buildPageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
  keywords,
}: PageMetadataInput): Metadata {
  const canonicalUrl = path.startsWith("/") ? `${SITE_URL}${path}` : `${SITE_URL}/${path}`;
  const fullTitle = absoluteTitle ? title : `${title} | SarkariFileKit`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: "SarkariFileKit",
      type: "website",
      locale: "en_IN",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
