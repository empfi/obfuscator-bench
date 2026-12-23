import type { Metadata } from "next";
import { entriesFor, entryLabel, type BenchmarkEntry } from "./benchmarks";

const pairs = [
  ["luraph", "centurion"],
  ["luraph", "moonveil"],
  ["centurion", "moonveil"],
];

export const productSlug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const slowdown = (e: BenchmarkEntry) => e.details?.stats?.find(s => s.label === "Runtime slowdown")?.value;

export interface Guide {
  kind: "product" | "free" | "comparison";
  path: string;
  title: string;
  description: string;
  rows: BenchmarkEntry[];
}

// getBench supplies rows in descending score order, including older releases.
export function guides(all: readonly BenchmarkEntry[]) {
  const entries = entriesFor(all, "roblox");
  const groups = new Map<string, BenchmarkEntry[]>();
  for (const e of entries) {
    const key = productSlug(e.name);
    if (!key || key === "free" || entries.some(row => row.id === key)) continue;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(e);
  }
  const pages: Guide[] = [];
  for (const [slug, rows] of groups) {
    const best = rows[0];
    pages.push({
      kind: "product", path: `/roblox/${slug}`, rows,
      title: `${best.name} obfuscator review`,
      description: `${entryLabel(best)} scored ${best.score}/100 in our Roblox benchmark. See runtime overhead, protection scores and evidence for each tested version.`,
    });
  }
  const free = entries.filter(e => e.kind === "Free" || e.kind === "Open");
  if (free.length && !entries.some(e => e.id === "free")) pages.push({
    kind: "free", path: "/roblox/free", rows: free,
    title: "Best free Roblox obfuscators",
    description: `Compare ${free.length} free and open-source Roblox obfuscator builds. ${entryLabel(free[0])} leads with ${free[0].score}/100. See speed and protection results.`,
  });
  for (const [left, right] of pairs) {
    const a = groups.get(left)?.[0];
    const b = groups.get(right)?.[0];
    if (!a?.details || !b?.details) continue;
    pages.push({
      kind: "comparison", path: `/compare/${left}-vs-${right}`, rows: [a, b],
      title: `${a.name} vs ${b.name}`,
      description: `${entryLabel(a)} scored ${a.score}/100 and ${entryLabel(b)} scored ${b.score}/100. Compare Roblox performance, protection and results across six tests.`,
    });
  }
  return pages;
}

export function guideMetadata({ title, path, description }: Guide): Metadata {
  return {
    title, description, alternates: { canonical: path },
    openGraph: { type: "article", url: path, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}
