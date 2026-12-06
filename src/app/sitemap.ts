import type { MetadataRoute } from "next";
import { getBench } from "@/data/bench-source";
import { entryHref } from "@/data/benchmarks";
import { CATEGORIES } from "@/data/categories";
import { LEGAL_DOCS, LEGAL_UPDATED } from "@/data/legal";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { entries, updated: lastModified } = await getBench();
  return [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    ...CATEGORIES.map((c) => ({ url: `${SITE.url}/${c.id}`, lastModified, changeFrequency: "weekly" as const, priority: c.live ? 0.9 : 0.4 })),
    ...LEGAL_DOCS.map((d) => ({ url: `${SITE.url}/${d.slug}`, lastModified: LEGAL_UPDATED, changeFrequency: "yearly" as const, priority: 0.2 })),
    ...entries.map((e) => ({
      url: `${SITE.url}${entryHref(e)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...entries.filter((e) => e.report).map((e) => ({
      url: `${SITE.url}${entryHref(e)}/report`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
