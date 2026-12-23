import snapshot from "../../public/bench.json";
import { cache } from "react";
import { CDN_BASE, FALLBACK_UPDATED, formatUpdated, type BenchmarkEntry, type EntryKind } from "@/data/benchmarks";
import { CATEGORIES, type CategoryId } from "@/data/categories";

export const benchUrl = (category: CategoryId) => `${process.env.BENCH_DATA_BASE ?? CDN_BASE}/${category}/bench.json`;

export interface BenchData {
  entries: readonly BenchmarkEntry[];
  updated: string;
  updatedLabel: string;
  byCategory: Partial<Record<CategoryId, { updated: string; updatedLabel: string; source: "cdn" | "fallback" }>>;
}

const KINDS: readonly EntryKind[] = ["Paid", "Free", "Open", "Private"];
const DETAIL_IDS = ["speed", "protection", "antitamper", "vm", "tooling", "variety"];

function parseEntry(raw: unknown, category: CategoryId): BenchmarkEntry | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.id !== "string" || typeof r.name !== "string" || typeof r.score !== "number") return null;
  if (typeof r.kind !== "string" || !KINDS.includes(r.kind as EntryKind)) return null;
  const entry: BenchmarkEntry = {
    id: r.id,
    category,
    name: r.name,
    version: typeof r.version === "string" ? r.version : "",
    kind: r.kind as EntryKind,
    score: r.score,
  };
  if (typeof r.url === "string") entry.url = r.url;
  if (r.referral === true) entry.referral = true;
  if (r.report === true) entry.report = true;
  const d = r.details as { scores?: Record<string, unknown>; stats?: unknown } | undefined;
  if (d && d.scores && typeof d.scores === "object") {
    const scores: Record<string, number> = {};
    for (const id of DETAIL_IDS) {
      const v = d.scores[id];
      if (typeof v !== "number") return entry; // incomplete details: ignore them, keep the entry
      scores[id] = v;
    }
    const stats = Array.isArray(d.stats)
      ? d.stats.filter((s): s is { label: string; value: string } => !!s && typeof s.label === "string" && typeof s.value === "string")
      : undefined;
    entry.details = { scores, ...(stats ? { stats } : {}) };
  }
  return entry;
}

interface CategoryBench {
  entries: readonly BenchmarkEntry[];
  updated: string;
  source: "cdn" | "fallback" | "none";
}

const fallbackFor = (category: CategoryId): CategoryBench => {
  const entries = category === "roblox"
    ? snapshot.entries.map(row => parseEntry(row, category)).filter((e): e is BenchmarkEntry => !!e).sort((a,b) => b.score - a.score)
    : [];
  return entries.length ? { entries, updated: snapshot.updated, source: "fallback" } : { entries: [], updated: FALLBACK_UPDATED, source: "none" };
};

const getCategoryBench = cache(async (category: CategoryId): Promise<CategoryBench> => {
  try {
    const res = await fetch(benchUrl(category), { signal: AbortSignal.timeout(5000), cf: { cacheTtl: 60, cacheEverything: true } } as RequestInit);
    if (!res.ok) return fallbackFor(category);
    const json = (await res.json()) as { updated?: unknown; entries?: unknown };
    if (typeof json.updated !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(json.updated) || !Array.isArray(json.entries)) return fallbackFor(category);
    const entries = json.entries.map((e) => parseEntry(e, category)).filter((e): e is BenchmarkEntry => e !== null);
    if (!entries.length) return fallbackFor(category);
    entries.sort((a, b) => b.score - a.score);
    return { entries, updated: json.updated, source: "cdn" };
  } catch {
    return fallbackFor(category);
  }
});

export const getBench = cache(async (): Promise<BenchData> => {
  const parts = await Promise.all(CATEGORIES.map(async (c) => [c.id, await getCategoryBench(c.id)] as const));
  const entries = parts.flatMap(([, p]) => p.entries);
  const byCategory: BenchData["byCategory"] = {};
  let updated = "";
  for (const [id, p] of parts) {
    if (p.source === "none") continue;
    byCategory[id] = { updated: p.updated, updatedLabel: formatUpdated(p.updated), source: p.source };
    if (p.updated > updated) updated = p.updated;
  }
  if (!updated) updated = FALLBACK_UPDATED;
  return { entries, updated, updatedLabel: formatUpdated(updated), byCategory };
});
