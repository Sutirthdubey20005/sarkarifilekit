import type { MetadataRoute } from "next";
import { EXAM_PRESETS } from "@/data/exams";

export const dynamic = "force-static";

const BASE_URL = "https://sarkarifilekit.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticDate = new Date("2026-03-05T00:00:00.000Z");

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: `${BASE_URL}/`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/exams`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/exam-pack-builder`,
      lastModified: staticDate,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/tools/photo-resizer`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/tools/signature-resizer`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/tools/pdf-tools`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/tools/format-converter`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/tools/background-remover`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/tools/age-calculator`,
      lastModified: staticDate,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${BASE_URL}/privacy`,
      lastModified: staticDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/disclaimer`,
      lastModified: staticDate,
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  const examRoutes: MetadataRoute.Sitemap = EXAM_PRESETS.map((exam) => ({
    url: `${BASE_URL}/exams/${exam.slug}`,
    lastModified: new Date(exam.lastVerified),
    changeFrequency: "weekly",
    priority: 0.95,
  }));

  return [...coreRoutes, ...examRoutes];
}
