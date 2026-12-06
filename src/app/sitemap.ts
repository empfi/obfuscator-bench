import type { MetadataRoute } from "next";
import { getBench } from "@/data/bench-source";
import { entryHref } from "@/data/benchmarks";
import { CATEGORIES } from "@/data/categories";
import { SITE } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { entries, updated: lastModified } = await getBench();
  return [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    ...CATEGORIES.map((c) => ({ url: `${SITE.url}/${c.id}`, lastModified, changeFrequency: "weekly" as const, priority: c.live ? 0.9 : 0.4 })),
    ...entries.map((e) => ({
      url: `${SITE.url}${entryHref(e)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
