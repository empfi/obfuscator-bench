"use client";

import { CATEGORY_ICONS } from "@/components/icons";
import { Radar } from "@/components/bench/Radar";
import { CATEGORY_MAX, colorFor, type BenchmarkEntry, type EntryDetails } from "@/data/benchmarks";

interface EntryBreakdownProps {
  entry: BenchmarkEntry;
  details: EntryDetails;
}

export function EntryBreakdown({ entry, details }: EntryBreakdownProps) {
  const color = colorFor(entry);
  return (
    <>
      <div className="bm-body">
        <Radar scores={details.scores} color={color} />
        <ul className="bm-cats" style={{ "--c": color } as React.CSSProperties}>
          {details.scores.map((c) => {
            const Icon = CATEGORY_ICONS[c.icon];
            return (
              <li key={c.id} className="bm-cat">
                <span className="bm-cat-ic"><Icon size={18} aria-hidden="true" /></span>
                <div>
                  <h4>{c.title}</h4>
                  <p>{c.desc}</p>
                </div>
                <output>{c.score}<small> / {CATEGORY_MAX}</small></output>
              </li>
            );
          })}
        </ul>
      </div>
      <dl className="bm-stats">
        {details.stats.map((s) => (
          <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>
        ))}
      </dl>
    </>
  );
}
