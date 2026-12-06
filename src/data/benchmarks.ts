
import type { CategoryId } from "@/data/categories";
import { SITE } from "@/lib/site";

export type EntryKind = "Paid" | "Free" | "Open" | "Private";

export interface BenchmarkEntry {
  id: string;
  category: CategoryId;
  name: string;
  version: string;
  kind: EntryKind;
  score: number;
  url?: string;
  referral?: boolean;
  details?: {
    scores: Record<string, number>;
    stats?: { label: string; value: string }[];
  };
}

export const FALLBACK_UPDATED = "2026-12-06";

export const formatUpdated = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

export const FALLBACK_ENTRIES: readonly BenchmarkEntry[] = [];

export const BENCHMARK_FILTERS = ["All", "Paid", "Free", "Open"] as const;
export type BenchmarkFilter = (typeof BENCHMARK_FILTERS)[number];

export const entryLabel = (e: BenchmarkEntry) => (e.version ? `${e.name} ${e.version}` : e.name);
export const findEntry = (entries: readonly BenchmarkEntry[], category: string, id: string) => entries.find((e) => e.category === category && e.id === id);
export const entriesFor = (entries: readonly BenchmarkEntry[], category: CategoryId) => entries.filter((e) => e.category === category);
export const entryHref = (e: BenchmarkEntry) => `/${e.category}/${e.id}`;

const FAMILY_COLORS: Record<string, string> = {
  Luraph: "#b8a3e8", Centurion: "#74b9ff", wYnFuscate: "#f5cd79", LPS: "#ff8f8f", MoonVeil: "#7fd4a6",
  "IronBrew 3": "#ffb27a", Prometheus: "#c8d86a", LuaObfuscator: "#e596d2", IronBrew: "#5fd8d4",
};
export const CDN_BASE = "https://cdn.obfuscator.tech";
export const logoFor = (e: BenchmarkEntry) => `${CDN_BASE}/${e.category}/${e.name.toLowerCase().replace(/\s+/g, "")}.webp`;
export const colorFor = (e: BenchmarkEntry) => FAMILY_COLORS[e.name] ?? "#ababab";

export const BENCHMARKS_HERO = {
  title: "Roblox Luau obfuscator benchmarks",
  intro:
    "Every popular Luau obfuscator ranked by how well it protects a script. Compare Luraph, Centurion, Moonveil, Prometheus and more, free and paid, side by side.",
  cta: "Try Centurion free",
  ctaHref: "https://centurion.best/login",
  rankingHeading: "Ranking",
  rankingSub: "Best overall score first, one colour per obfuscator",
};

export const BENCHMARK_METHOD = {
  heading: "How we score",
  sub: "Open, so you can run it yourself",
  text:
    "Every score comes from one benchmark that anyone can read and run against any obfuscator. The source will be published on GitHub, with the tests, the scoring and the results for each version listed above.",
  cta: "View the benchmark on GitHub",
  soon: "Coming soon",
  repoUrl: "",
};

export const METHOD_STEPS = [
  { title: "One fixed corpus", desc: "Every obfuscator in a category protects the same set of scripts: tight loops, string work, tables, closures and the platform's own APIs." },
  { title: "Six categories", desc: "Speed, protection, anti-tamper, VM strength, tooling resistance and output size are each scored on their own." },
  { title: "Summed, not averaged", desc: "Category points add up to the overall score, so a tool cannot hide a weak category behind a strong one." },
  { title: "Reproducible", desc: "Versions, settings and tests are published so every number can be re-run and challenged." },
] as const;

export const benchmarksStructuredData = (entries: readonly BenchmarkEntry[], updated: string, category: CategoryId, name: string, description: string) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name,
  description,
  url: `${SITE.url}/${category}`,
  dateModified: updated,
  numberOfItems: entriesFor(entries, category).length,
  itemListOrder: "https://schema.org/ItemListOrderDescending",
  itemListElement: entriesFor(entries, category).map((e, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${entryLabel(e)} (${e.kind}), score ${e.score}`,
    url: `${SITE.url}${entryHref(e)}`,
  })),
});

export const CATEGORY_MAX = 12;

export type CategoryIcon = "Lightning" | "Shield" | "LockKey" | "Cpu" | "Code" | "Layers";

export const BENCHMARK_CATEGORIES: readonly { id: string; title: string; icon: CategoryIcon; desc: string }[] = [
  { id: "speed", title: "Speed", icon: "Lightning", desc: "Load time and the runtime overhead added by the protection." },
  { id: "protection", title: "Protection", icon: "Shield", desc: "How much of the payload and its guards survive a serious deobfuscation attempt." },
  { id: "antitamper", title: "Anti-tamper", icon: "LockKey", desc: "Integrity checks and environment gates: what the script does once it is tampered with." },
  { id: "vm", title: "VM strength", icon: "Cpu", desc: "Depth of the virtual machine: custom opcodes, dispatch and bytecode encoding." },
  { id: "tooling", title: "Tooling resistance", icon: "Code", desc: "How well the output holds up against automated lifters, devirtualizers and dumpers." },
  { id: "size", title: "Size & variety", icon: "Layers", desc: "Output size compared with the original script, and how much two builds differ." },
];

export interface EntryDetails {
  scores: (typeof BENCHMARK_CATEGORIES[number] & { score: number })[];
  stats: { label: string; value: string }[];
  strongest: { title: string };
  weakest: { title: string };
}

export function buildDetails(entry: BenchmarkEntry): EntryDetails | null {
  if (!entry.details) return null;
  const scores = BENCHMARK_CATEGORIES.map((c) => ({ ...c, score: entry.details!.scores[c.id] ?? 0 }));
  const sorted = [...scores].sort((a, b) => b.score - a.score);
  return { scores, stats: entry.details.stats ?? [], strongest: sorted[0], weakest: sorted[sorted.length - 1] };
}
