import Link from "next/link";
import { entryHref, entryLabel, type BenchmarkEntry } from "@/data/benchmarks";
import type { Category } from "@/data/categories";

export function ResultsSummary({ cat, entries, updated, updatedLabel }: { cat: Category; entries: readonly BenchmarkEntry[]; updated: string; updatedLabel: string }) {
  if (!entries.length) return null;
  const [first, second, third] = entries;
  const free = entries.filter((e) => e.kind === "Free" || e.kind === "Open");
  const bestFree = free[0];
  return (
    <section className="mk-section results" aria-labelledby="results-title">
      <h2 id="results-title" className="mk-t">
        Best {cat.name} obfuscator
        <span>
          Last updated <time dateTime={updated}>{updatedLabel}</time>
        </span>
      </h2>
      <p className="mk-prose results-answer">
        <strong>{entryLabel(first)}</strong> has the highest score in the {cat.name} obfuscator benchmark with {first.score} points
        {second && <>, followed by {entryLabel(second)} ({second.score})</>}
        {third && <> and {entryLabel(third)} ({third.score})</>}.
        {bestFree && <> The best free or open source option is {entryLabel(bestFree)} with {bestFree.score}.</>} Every obfuscator is
        tested on the same scripts and scored on speed, protection, anti-tamper, VM strength, tooling resistance and output size.
      </p>
      <div className="results-table-wrap">
        <table className="results-table">
          <caption>{cat.name} obfuscator benchmark results, highest overall score first</caption>
          <thead>
            <tr><th scope="col">Rank</th><th scope="col">Obfuscator</th><th scope="col">Type</th><th scope="col">Overall score</th></tr>
          </thead>
          <tbody>
            {entries.map((e, i) => (
              <tr key={e.id}>
                <td>{i + 1}</td>
                <th scope="row"><Link href={entryHref(e)}>{entryLabel(e)}</Link></th>
                <td>{e.kind}</td>
                <td>{e.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
