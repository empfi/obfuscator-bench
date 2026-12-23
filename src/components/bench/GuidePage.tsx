import Link from "next/link";
import Image from "next/image";
import type { BenchData } from "@/data/bench-source";
import { BENCHMARK_CATEGORIES, buildDetails, entryHref, entryLabel, type BenchmarkEntry } from "@/data/benchmarks";
import { guides, productSlug, slowdown, type Guide } from "@/data/guides";
import { SITE } from "@/lib/site";
import { breadcrumbs } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";

export function GuideLinks({ entries, current }: { entries: readonly BenchmarkEntry[]; current?: Guide }) {
  const links = guides(entries).filter(g => {
    if (g.path === current?.path) return false;
    if (!current) return true;
    return g.rows.some(row => current.rows.some(e => e.name === row.name));
  });
  return <nav className="guide-links" aria-label="Related benchmarks">
    {links.map(g => <Link key={g.path} href={g.path}>{g.kind === "product" ? g.rows[0].name : g.title}</Link>)}
    <Link href="/methodology">How we score</Link>
  </nav>;
}

function Comparison({ rows }: { rows: BenchmarkEntry[] }) {
  const [a, b] = rows;
  const [first, second] = a.score >= b.score ? [a, b] : [b, a];
  const gap = +(first.score - second.score).toFixed(1);
  return <>
    <p>{gap ? `${entryLabel(first)} leads by ${gap} points overall.` : "Both versions have the same overall score."} We compare each product’s highest-scoring tested version. The totals are rounded to one decimal place. Compare individual measures below.</p>
    <div className="results-table-wrap"><table className="results-table">
      <caption>Roblox scores by category</caption>
      <thead><tr><th>Measure</th>{rows.map(e => <th key={e.id} scope="col">{entryLabel(e)}</th>)}</tr></thead>
      <tbody>
        {BENCHMARK_CATEGORIES.map(c => <tr key={c.id}><th scope="row">{c.title} / 10</th>{rows.map(e => <td key={e.id}>{e.details!.scores[c.id]}</td>)}</tr>)}
        <tr><th scope="row">Slowdown</th>{rows.map(e => <td key={e.id}>{slowdown(e) ?? "—"}</td>)}</tr>
        <tr><th scope="row">Overall / 100</th>{rows.map(e => <td key={e.id}>{e.score}</td>)}</tr>
      </tbody>
    </table></div>
    <section><h2>Which should you choose?</h2>
      {rows.map((e, i) => {
        const other = rows[1-i];
        const wins = BENCHMARK_CATEGORIES.filter(c => e.details!.scores[c.id] > other.details!.scores[c.id]);
        return <p key={e.id}>{wins.length
          ? `Start with ${e.name} if you prioritize ${new Intl.ListFormat("en", { type: "disjunction" }).format(wins.map(c => c.title.toLowerCase()))}. It scored higher on ${wins.length} of six measures.`
          : `${e.name} did not outperform ${other.name} on any individual measure.`}</p>;
      })}
      <p>Lower slowdown means less runtime overhead on our test script. Check your own workload before choosing.</p>
    </section>
  </>;
}

function Findings({ guide }: { guide: Guide }) {
  const { rows, kind } = guide;
  const best = rows[0];
  const details = buildDetails(best);
  const fastest = rows.filter(e => /^\d+(\.\d+)?x$/.test(slowdown(e) ?? ""))
    .sort((a,b) => parseFloat(slowdown(a)!) - parseFloat(slowdown(b)!))[0];
  const open = rows.find(e => e.kind === "Open");
  return <>
    <p>{entryLabel(best)} scored {best.score}/100{rows.length > 1 && `, the highest of ${rows.length} tested versions`}. {details && <>Its strongest measure was {details.strongest.title.toLowerCase()} and its weakest was {details.weakest.title.toLowerCase()}.</>}</p>
    {kind === "free" && open && <p>If you need source access, start with <Link href={entryHref(open)}>{entryLabel(open)}</Link>. It scored {open.score}/100, highest among open-source entries. Check the project’s license before distribution.</p>}
    {fastest && <p>{entryLabel(fastest)} recorded {slowdown(fastest)} runtime slowdown{fastest !== best && `, compared with ${slowdown(best) ?? "an unreported value"} for ${entryLabel(best)}`}. {fastest !== best && "Try this version first if runtime matters more than the overall score."}</p>}
  </>;
}

function Badge({ entry }: { entry: BenchmarkEntry }) {
  const slug = productSlug(entry.name);
  const src = `/badges/${slug}`;
  return <section><h2>Share this benchmark</h2>
    <p>Paste this Markdown in a README to show the best tested score. The badge updates with the ranking.</p>
    <Image unoptimized src={src} width={218 + entry.name.length * 8} height={28} alt={`${entry.name} benchmark score ${entry.score}/100`} />
    <pre><code>{`[![${entry.name} Roblox benchmark](${SITE.url}${src})](${SITE.url}/roblox/${slug})`}</code></pre>
  </section>;
}

export function GuidePage({ guide, bench }: { guide: Guide; bench: BenchData }) {
  const { rows, title, path, kind } = guide;
  const date = bench.byCategory.roblox!;
  return <article className="lg guide">
    <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: "Roblox", path: "/roblox" }, { name: title, path }])} />
    <p><Link href="/roblox">Roblox benchmarks</Link> / Updated <time dateTime={date.updated}>{date.updatedLabel}</time></p>
    <h1>{title}</h1>
    {kind === "comparison" ? <Comparison rows={rows} /> : <Findings guide={guide} />}
    <section><h2>{kind === "comparison" ? "Supporting reports" : "Tested versions by score"}</h2>
      <div className="results-table-wrap"><table className="results-table guide-versions">
        <caption>Tested versions and supporting evidence</caption>
        <thead><tr><th>Version</th><th>Type</th><th>Score / 100</th><th>Slowdown</th><th>Protection / 10</th><th>Evidence</th></tr></thead>
        <tbody>{rows.map(e => <tr key={e.id}>
          <th scope="row"><Link href={entryHref(e)}>{entryLabel(e)}</Link></th>
          <td data-label="Type">{e.kind}</td><td data-label="Score / 100">{e.score}</td><td data-label="Slowdown">{slowdown(e) ?? "—"}</td><td data-label="Protection / 10">{e.details?.scores.protection ?? "—"}</td>
          <td data-label="Evidence">{e.report ? <Link href={`${entryHref(e)}/report`}>Report</Link> : "—"}</td>
        </tr>)}</tbody>
      </table></div>
    </section>
    <section><h2>Explore the results</h2><GuideLinks entries={bench.entries} current={guide} /></section>
    {kind === "product" && <Badge entry={rows[0]} />}
  </article>;
}
