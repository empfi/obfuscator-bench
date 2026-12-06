import { entriesFor, entryLabel, type BenchmarkEntry } from "@/data/benchmarks";
import { CATEGORIES, type Category } from "@/data/categories";
import type { FaqItem } from "@/lib/seo";

const METRICS = "speed, protection, anti-tamper, VM strength, tooling resistance and output size";

export function categoryFaq(cat: Category, all: readonly BenchmarkEntry[], updatedLabel: string): FaqItem[] {
  const entries = entriesFor(all, cat.id);
  const [first, second] = entries;
  const items: FaqItem[] = [];

  if (first) {
    items.push({
      q: `What is the best ${cat.name} obfuscator?`,
      a: `${entryLabel(first)} currently has the highest score in the ${cat.name} benchmark with ${first.score} points${
        second ? `, ahead of ${entryLabel(second)} at ${second.score}` : ""
      }. Scores are updated as new versions are tested, last on ${updatedLabel}.`,
    });
    const free = entries.filter((e) => e.kind === "Free" || e.kind === "Open");
    if (free.length) {
      items.push({
        q: `Are there free ${cat.name} obfuscators?`,
        a: `Yes. ${free.map((e) => `${entryLabel(e)} (${e.score})`).join(", ")} are free or open source and are included in the ranking, so you can compare them with paid tools.`,
      });
    }
  } else {
    items.push({
      q: `When will the ${cat.name} obfuscator benchmark be available?`,
      a: `The ${cat.name} benchmark is being prepared. It will use the same method as the Roblox ranking, so results can be compared across categories.`,
    });
  }

  items.push({
    q: `How are ${cat.name} obfuscators scored?`,
    a: `Every obfuscator protects the same set of scripts and is scored on ${METRICS}. The category points are added together into one overall score, so a weak area cannot be hidden by a strong one.`,
  });
  items.push({
    q: "How often is the benchmark updated?",
    a: `Results are republished when new obfuscator versions are tested. The current results were last updated on ${updatedLabel}.`,
  });
  return items;
}

export const homeFaq = (all: readonly BenchmarkEntry[]): FaqItem[] => [
  {
    q: "What is Obfuscator Bench?",
    a: "Obfuscator Bench is an independent benchmark that scores code obfuscators on protection, speed and output size using the same method for every tool, so the numbers can be compared and checked.",
  },
  {
    q: "Which obfuscators are compared?",
    a: `The Roblox ranking currently compares ${[...new Set(entriesFor(all, "roblox").map((e) => e.name))].join(", ")}. Luau and Lua benchmarks are coming next.`,
  },
  {
    q: "How are the scores calculated?",
    a: `Each obfuscator is tested on the same scripts and scored on ${METRICS}. The category points add up to one overall score.`,
  },
  {
    q: "Is the benchmark independent?",
    a: "Scores come from the same tests for every tool. Some links to paid tools are referral links, which never change a score.",
  },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
