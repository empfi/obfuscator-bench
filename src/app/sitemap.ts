import type { MetadataRoute } from "next";
import { getBench } from "@/data/bench-source";
import { entryHref } from "@/data/benchmarks";
import { CATEGORIES } from "@/data/categories";
import { LEGAL_DOCS, LEGAL_UPDATED } from "@/data/legal";
import { guides } from "@/data/guides";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { entries, byCategory, updated: lastModified } = await getBench();
  return [
    { url: SITE.url, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/methodology` },
    ...guides(entries).map(g => ({ url: SITE.url + g.path, lastModified: byCategory.roblox?.updated })),
    ...CATEGORIES.filter(c => byCategory[c.id]).map((c) => ({ url: `${SITE.url}/${c.id}`, lastModified, changeFrequency: "weekly" as const, priority: 0.9 })),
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
