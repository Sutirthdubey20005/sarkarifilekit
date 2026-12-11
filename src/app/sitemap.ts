import type { MetadataRoute } from "next";
import { EXAM_PRESETS } from "@/data/exams";
import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticDate = new Date("2026-03-05T00:00:00.000Z");

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/exams`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/exam-pack-builder`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/tools/photo-resizer`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/tools/signature-resizer`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/tools/pdf-tools`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: staticDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/disclaimer`,
      lastModified: staticDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const examRoutes: MetadataRoute.Sitemap = EXAM_PRESETS.map((exam) => ({
    url: `${SITE_URL}/exams/${exam.slug}`,
    lastModified: new Date(exam.lastVerified),
    changeFrequency: "weekly",
    priority: 0.95,
  }));

  return [...coreRoutes, ...examRoutes];
}
