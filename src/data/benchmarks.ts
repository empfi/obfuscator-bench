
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
  report?: boolean;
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
export const logoFor = (e: BenchmarkEntry) => `${CDN_BASE}/${e.category}/${e.name.toLowerCase().replace(/\s+/g, "")}.png`;
export const colorFor = (e: BenchmarkEntry) => FAMILY_COLORS[e.name] ?? "#ababab";

export const BENCHMARKS_HERO = {
  title: "Roblox Luau obfuscator benchmarks",
  intro:
    "Every popular Luau obfuscator we could get our hands on, ranked by how well it protects a script. Luraph, Centurion, MoonVeil, Prometheus and the rest, free and paid.",
  cta: "Try Centurion free",
  ctaHref: "https://centurion.best/upgrade?ref=luaprotect",
  rankingHeading: "Ranking",
  rankingSub: "Highest score first",
};

export const BENCHMARK_METHOD = {
  heading: "How we score",
  sub: "Blind, and with receipts",
  text:
    "Claude reads what each obfuscator produces without ever seeing the original script, and has to work out how it is protected. Every finding has to quote the file, and a checker throws out any quote that is not really there. All of it sits on each obfuscator's report page.",
  cta: "Read the top report",
};

export const METHOD_STEPS = [
  { title: "A blind read", desc: "Claude gets the protected file and nothing else. No original script, no hints. It has to work out how the thing is built and whether it can tell what the script does." },
  { title: "Receipts for everything", desc: "Each finding points at a real line in the file. A checker looks for every quote, and anything it cannot find gets thrown out." },
  { title: "Three builds, six scores", desc: "We protect the same script three times and score speed, protection, anti-tamper, VM strength, tooling resistance and variety out of 10. Speed counts the most." },
  { title: "Read it yourself", desc: "The samples, quotes and notes are on each obfuscator's report page. If a score looks off, you can see exactly where it came from." },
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

export const CATEGORY_MAX = 10;

export type CategoryIcon = "Lightning" | "Shield" | "LockKey" | "Cpu" | "Code" | "Layers";

export const BENCHMARK_CATEGORIES: readonly { id: string; title: string; icon: CategoryIcon; desc: string }[] = [
  { id: "speed", title: "Speed", icon: "Lightning", desc: "How fast it loads and how much overhead it adds." },
  { id: "protection", title: "Protection", icon: "Shield", desc: "How well the code and its guards hold up if someone tries to reverse it." },
  { id: "antitamper", title: "Anti-tamper", icon: "LockKey", desc: "Integrity checks and environment traps that catch tampering." },
  { id: "vm", title: "VM strength", icon: "Cpu", desc: "How complex the VM is: custom opcodes, dispatch and bytecode encoding." },
  { id: "tooling", title: "Tooling resistance", icon: "Code", desc: "How well it holds up against lifters, devirtualizers and dumpers." },
  { id: "variety", title: "Variety", icon: "Layers", desc: "How much two builds of the same script actually differ." },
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
