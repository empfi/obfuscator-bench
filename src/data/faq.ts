import { entriesFor, entryLabel, type BenchmarkEntry } from "@/data/benchmarks";
import { CATEGORIES, type Category } from "@/data/categories";
import type { FaqItem } from "@/lib/seo";

const METRICS = "speed, protection, anti-tamper, VM strength, tooling resistance and variety";

export function categoryFaq(cat: Category, all: readonly BenchmarkEntry[], updatedLabel: string): FaqItem[] {
  const entries = entriesFor(all, cat.id);
  const [first, second] = entries;
  const items: FaqItem[] = [];

  if (first) {
    items.push({
      q: `What is the best ${cat.name} obfuscator?`,
      a: `${entryLabel(first)} currently leads the ${cat.name} ranking with ${first.score} points${
        second ? `, ahead of ${entryLabel(second)} (${second.score})` : ""
      }. Last updated ${updatedLabel}.`,
    });
    const free = entries.filter((e) => e.kind === "Free" || e.kind === "Open");
    if (free.length) {
      items.push({
        q: `Are there free ${cat.name} obfuscators?`,
        a: `Yes — ${free.map((e) => `${entryLabel(e)} (${e.score})`).join(", ")} are free or open source, and we test them alongside the paid ones.`,
      });
    }
  } else {
    items.push({
      q: `When will the ${cat.name} obfuscator benchmark be available?`,
      a: `We're working on the ${cat.name} tests now. They'll use the same setup as the Roblox ranking.`,
    });
  }

  items.push({
    q: `How are ${cat.name} obfuscators scored?`,
    a: `Claude reads three protected builds of each obfuscator without the original script and scores ${METRICS} out of 10. Those get weighted into one score out of 100.`,
  });
  items.push({
    q: "How often is the benchmark updated?",
    a: `Whenever we test new obfuscator versions. Current results are from ${updatedLabel}.`,
  });
  return items;
}

export const homeFaq = (all: readonly BenchmarkEntry[]): FaqItem[] => [
  {
    q: "What is Obfuscator Bench?",
    a: "An independent benchmark for code obfuscators. Claude reads the protected output blind, quotes the exact lines behind every finding, and a checker drops any quote that isn't actually in the file.",
  },
  {
    q: "Which obfuscators are compared?",
    a: `The Roblox ranking covers ${[...new Set(entriesFor(all, "roblox").map((e) => e.name))].join(", ")}. Luau and plain Lua are next.`,
  },
  {
    q: "How are the scores calculated?",
    a: `Claude reads three protected builds of each obfuscator blind and scores ${METRICS} out of 10. Speed counts 3x and variety 0.5x, with a bonus if it couldn't figure out what the script does.`,
  },
  {
    q: "Is the benchmark independent?",
    a: "Yes. Everything is tested the same way and every finding is public on the report page. Some links to paid tools are referral links, which never affect a score.",
  },
];

export const CATEGORY_IDS = CATEGORIES.map((c) => c.id);
