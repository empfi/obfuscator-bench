import { guides } from "@/data/guides";
import { getBench } from "@/data/bench-source";
import { entriesFor, entryHref, entryLabel } from "@/data/benchmarks";
import { CATEGORIES } from "@/data/categories";
import { SITE } from "@/lib/site";

export async function GET() {
  const { entries: all, updatedLabel } = await getBench();
  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `Scores are produced with one method for every obfuscator: speed, protection, anti-tamper, VM strength, tooling resistance and variety are scored separately and weighted into one score. Results last updated ${updatedLabel}.`,
    "",
    "## Comparisons and reviews",
    `- [Methodology](${SITE.url}/methodology)`,
    ...guides(all).map(g => `- [${g.title}](${SITE.url}${g.path})`),
    "",
    "## Benchmarks",
    ...CATEGORIES.map((c) => `- [${c.title}](${SITE.url}/${c.id}): ${c.intro}${c.live ? "" : " (coming soon)"}`),
  ];
  for (const c of CATEGORIES) {
    const entries = entriesFor(all, c.id);
    if (!entries.length) continue;
    lines.push("", `## ${c.name} ranking (overall score, highest first)`);
    entries.forEach((e, i) => {
      const reportNote = e.report ? ` | [Report](${SITE.url}${entryHref(e)}/report)` : "";
      lines.push(`${i + 1}. [${entryLabel(e)}](${SITE.url}${entryHref(e)}): ${e.score}/100 (${e.kind})${reportNote}`);
    });
  }
  lines.push("", "## Full data", `- [Complete results, 6-axis breakdowns, and method](${SITE.url}/llms-full.txt)`);
  lines.push("", "## Notes", "- Some links to paid tools are referral links; they never affect a score.", "");
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
