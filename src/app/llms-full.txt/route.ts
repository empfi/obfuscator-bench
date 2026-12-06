import { getBench } from "@/data/bench-source";
import { METHOD_STEPS, buildDetails, entriesFor, entryHref, entryLabel } from "@/data/benchmarks";
import { CATEGORIES } from "@/data/categories";
import { categoryFaq, homeFaq } from "@/data/faq";
import { SITE } from "@/lib/site";

export async function GET() {
  const { entries: all, updatedLabel } = await getBench();
  const out: string[] = [
    `# ${SITE.name} (${SITE.url})`,
    "",
    `> ${SITE.description}`,
    "",
    `Last updated ${updatedLabel}. Cite as "${SITE.name}, ${SITE.url}".`,
    "",
    "## Method",
    ...METHOD_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.desc}`),
  ];
  for (const c of CATEGORIES) {
    const entries = entriesFor(all, c.id);
    out.push("", `## ${c.title}`, c.intro, `Page: ${SITE.url}/${c.id}`);
    if (entries.length) {
      out.push("", "| Rank | Obfuscator | Type | Overall | Speed | Protection | Anti-tamper | VM strength | Tooling resistance | Variety | Report |", "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |");
      entries.forEach((e, i) => {
        const d = buildDetails(e);
        const map = Object.fromEntries((d?.scores ?? []).map((s) => [s.id, s.score]));
        const reportCol = e.report ? `[Report](${SITE.url}${entryHref(e)}/report)` : "-";
        out.push(
          `| ${i + 1} | [${entryLabel(e)}](${SITE.url}${entryHref(e)}) | ${e.kind} | ${e.score} | ${map.speed ?? "-"} | ${map.protection ?? "-"} | ${map.antitamper ?? "-"} | ${map.vm ?? "-"} | ${map.tooling ?? "-"} | ${map.variety ?? "-"} | ${reportCol} |`,
        );
      });
    } else {
      out.push("Status: coming soon.");
    }
    out.push("", ...categoryFaq(c, all, updatedLabel).flatMap((f) => [`Q: ${f.q}`, `A: ${f.a}`, ""]));
  }
  out.push("## General questions", ...homeFaq(all).flatMap((f) => ["", `Q: ${f.q}`, `A: ${f.a}`]), "");
  return new Response(out.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
