import Link from "next/link";
import { BENCHMARK_CATEGORIES, entryHref, entryLabel } from "@/data/benchmarks";
import { getBench } from "@/data/bench-source";

export const metadata = {
  title: "Roblox obfuscator benchmark methodology",
  description: "How we test three protected builds, measure runtime slowdown, verify AI findings and combine six scores into the Roblox ranking.",
  alternates: { canonical: "/methodology" },
};

export default async function Methodology() {
  const { entries } = await getBench();
  const example = entries.find(e => e.category === "roblox" && e.report);
  return <article className="lg guide">
    <h1>How we test Roblox obfuscators</h1>
    <p>We run the same script through each version three times. This lets us compare products on a shared workload and see how much their output varies between builds.</p>
    <section><h2>What the judge sees</h2>
      <p>Claude reads the protected files without the original script. It records what it can infer about the program and cites the output behind each finding. A checker discards quotes it cannot locate. A matching quote confirms the text exists. The interpretation can still be wrong.</p>
      <p>“Programs recovered” counts samples where the judge reported application-level recovery. A zero means the judge did not recover the application in these trials. It cannot establish that recovery is impossible.</p>
    </section>
    <section><h2>Six scores out of ten</h2>
      <ul>{BENCHMARK_CATEGORIES.map(c => <li key={c.id}><strong>{c.title}</strong> — {c.desc}</li>)}</ul>
      <p>Speed carries triple weight and variety half weight. The rubric also rewards builds whose purpose the judge could not determine. We publish the lower estimate of the mean overall score, rounded to one decimal place. Averaging the displayed category scores will give a different number.</p>
    </section>
    <section><h2>How to read the results</h2>
      <p>Runtime slowdown averages available sample ratios and rounds to a whole number. A 4x result means the tested workload took about four times as long as the baseline. Smaller is better. A script that runs once at startup may tolerate overhead that a per-frame script cannot.</p>
      <p>We rank tested versions individually. Comparisons use each product’s highest-scoring version. Three builds of one workload give limited evidence, especially when scores are close. Test your own scripts and check compatibility before making a decision.</p>
      {example && <p>Follow the evidence in the <Link href={`${entryHref(example)}/report`}>{entryLabel(example)} report</Link> or inspect the <a href="https://github.com/empfi/umbra-benchmark-roblox">benchmark runner</a>.</p>}
      <p>See the <Link href="/disclosure">advertising and affiliate disclosure</Link> and the <Link href="/roblox">full ranking</Link>.</p>
    </section>
  </article>;
}
