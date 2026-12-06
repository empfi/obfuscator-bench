"use client";

import { FamilyLogo } from "@/components/bench/FamilyLogo";
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { DetailModal } from "@/components/bench/DetailModal";
import {
  BENCHMARK_FILTERS,
  colorFor,
  entryHref,
  entryLabel,
  logoFor,
  type BenchmarkEntry,
  type BenchmarkFilter,
} from "@/data/benchmarks";

type View = "Chart" | "Leaderboard";
const VIEWS: readonly View[] = ["Chart", "Leaderboard"];

function useInView(ref: RefObject<HTMLElement | null>) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}

interface SegmentedProps<T extends string> {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  render?: (option: T) => ReactNode;
}

function Segmented<T extends string>({ label, options, value, onChange, render }: SegmentedProps<T>) {
  const root = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState({ x: 0, w: 0 });

  useEffect(() => {
    const measure = () => {
      const btn = root.current?.querySelector<HTMLElement>('button[aria-pressed="true"]');
      if (btn) setPill({ x: btn.offsetLeft, w: btn.offsetWidth });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (root.current) ro.observe(root.current);
    return () => ro.disconnect();
  }, [value]);

  return (
    <div className="bm-seg" role="group" aria-label={label} ref={root}>
      <span className="bm-pill" aria-hidden="true" style={{ width: pill.w, transform: `translateX(${pill.x}px)` }} />
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={value === o} onClick={() => onChange(o)}>
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  );
}

interface ListProps {
  entries: readonly BenchmarkEntry[];
  max: number;
  onOpen: (entry: BenchmarkEntry) => void;
}

const vars = (v: Record<string, string | number>) => v as React.CSSProperties;

function Chart({ entries, max, onOpen }: ListProps) {
  return (
    <>
      <div className="bm-chart" role="img" aria-label={`Bar chart of ${entries.length} obfuscators by overall score, highest first`}>
        {entries.map((e, i) => (
          <button
            key={e.id}
            type="button"
            className="bm-col bm-open"
            aria-label={`${entryLabel(e)}, ${e.kind}, score ${e.score}. Show details`}
            onClick={() => onOpen(e)}
          >
            <span className="bm-bar" style={vars({ "--h": `${Math.max((e.score / max) * 100, 8)}%`, "--c": colorFor(e), "--i": i })}>
              <b>{e.score}</b>
            </span>
          </button>
        ))}
      </div>
      <div className="bm-logos" aria-hidden="true">
        {entries.map((e, i) => (
          <div key={e.id} style={vars({ "--i": i })}>
            <FamilyLogo className="bm-logo" src={logoFor(e)} size={24} name={e.name} color={colorFor(e)} />
          </div>
        ))}
      </div>
      <div className="bm-labels">
        {entries.map((e, i) => (
          <div key={e.id} className="bm-label" style={vars({ "--i": i })}>
            <button type="button" className="bm-open" tabIndex={-1} aria-hidden="true" onClick={() => onOpen(e)}>
              {e.name} <small>{[e.version, e.kind].filter(Boolean).join(" · ")}</small>
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function Leaderboard({ entries, max, onOpen }: ListProps) {
  return (
    <ol className="bm-list">
      {entries.map((e, i) => (
        <li key={e.id}>
          <button
            type="button"
            className="bm-row is-link bm-open"
            style={vars({ "--i": i })}
            aria-label={`${entryLabel(e)}, ${e.kind}, score ${e.score}. Show details`}
            onClick={() => onOpen(e)}
          >
            <span className="bm-rank">{i + 1}</span>
            <span className="bm-name">
              <FamilyLogo className="bm-logo" src={logoFor(e)} size={24} name={e.name} color={colorFor(e)} />
              <span>{e.name}</span>
              {e.version && <small>{e.version}</small>}
            </span>
            <span className="bm-kind">{e.kind}</span>
            <span className="bm-track" aria-hidden="true">
              <i style={vars({ "--w": `${(e.score / max) * 100}%`, "--c": colorFor(e), "--i": i })} />
            </span>
            <span className="bm-score"><b>{e.score}</b></span>
          </button>
        </li>
      ))}
    </ol>
  );
}

export function BenchmarkExplorer({ entries: all, updatedLabel }: { entries: readonly BenchmarkEntry[]; updatedLabel: string }) {
  const [filter, setFilter] = useState<BenchmarkFilter>("All");
  const [view, setView] = useState<View>("Chart");
  const [open, setOpen] = useState<BenchmarkEntry | null>(null);
  const pushed = useRef(false);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage);

  const max = all[0]?.score ?? 100;
  const entries = useMemo(
    () => (filter === "All" ? all : all.filter((e) => e.kind === filter)),
    [filter, all],
  );
  const count = (f: BenchmarkFilter) => (f === "All" ? all.length : all.filter((e) => e.kind === f).length);
  const List = view === "Chart" ? Chart : Leaderboard;

  const show = (entry: BenchmarkEntry) => {
    if (!pushed.current) {
      window.history.pushState(null, "", entryHref(entry));
      pushed.current = true;
    }
    setOpen(entry);
  };
  const close = () => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back();
    }
    setOpen(null);
  };
  useEffect(() => {
    const onPop = () => {
      pushed.current = false;
      setOpen(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <>
      <div className="bm-controls">
        <Segmented
          label="Filter by price"
          options={BENCHMARK_FILTERS}
          value={filter}
          onChange={setFilter}
          render={(f) => <>{f}<small>{count(f)}</small></>}
        />
        <Segmented label="View" options={VIEWS} value={view} onChange={setView} />
      </div>
      <div className={`bm-stage${seen ? " is-in" : ""}`} ref={stage}>
        <List key={`${view}-${filter}`} entries={entries} max={max} onOpen={show} />
      </div>
      <p className="bm-note">Last updated {updatedLabel}. Links to paid tools may be referral links.</p>
      {open && <DetailModal entry={open} onClose={close} />}
    </>
  );
}
