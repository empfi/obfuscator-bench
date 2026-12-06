"use client";

import { useEffect, useRef, useState } from "react";
import { SampleViewer, type ViewerTarget } from "@/components/report/SampleViewer";
import { Lua } from "@/lib/lua-highlight";
import {
  AXIS_ORDER,
  AXIS_TITLES,
  CHECKS,
  LISTS,
  MUTATION,
  RECOVERY,
  answerOf,
  formatBytes,
  humanize,
  reasonParts,
  type Evidence,
  type Finding,
  type Report,
  type SampleReport,
  type Tone,
} from "@/data/report";

const AXIS_COLORS: Record<string, string> = {
  speed: "#f5b73b",
  protection: "#34d399",
  anti_tamper: "#f87171",
  vm_strength: "#a78bfa",
  tooling: "#2dd4bf",
  variety: "#f472b6",
};

function Title({ children, as: Tag = "h2" }: { children: React.ReactNode; as?: "h2" | "h3" }) {
  return <Tag className={`rp-title${Tag === "h3" ? " rp-title-sm" : ""}`}>{children}</Tag>;
}

type Open = (file: string, evidence: Evidence[], index: number) => void;

const at = (e: Evidence) => e.offset ?? e.start ?? 0;

const GROUPS: { title: string; sub: string; keys: string[] }[] = [
  { title: "How the code runs", sub: "The shape of the interpreter that executes the protected program.", keys: ["logic_form", "dispatch", "operand_decoding", "fused_handlers", "duplicate_handlers", "loader_flattened"] },
  { title: "How the data is hidden", sub: "What stands between the file and the program's bytecode and strings.", keys: ["bytecode_cipher", "string_cipher", "ciphers"] },
  { title: "What the judge could read", sub: "Anything that was decoded, left in plain sight or sitting outside the VM.", keys: ["static_decode", "exposed_plaintext", "exposed_checks", "opt_out", "anti_tamper", "rewriting"] },
];

export function ClaudeMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="rp-claude">
      <path
        fill="currentColor"
        d="m4.7 15.9 4.7-2.6.1-.2-.1-.1h-.2l-.8-.1-2.7-.1-2.3-.1-2.3-.1-.6-.1-.5-.7v-.3l.5-.4.7.1 1.5.1 2.3.2 1.7.1 2.5.3h.4l.1-.2-.1-.1-.1-.1-2.4-1.6-2.6-1.7-1.4-1-.7-.5-.4-.5-.2-1 .6-.8.9.1.2.1.9.7 1.9 1.5 2.5 1.8.4.3.2-.1v-.1l-.2-.3-1.4-2.5-1.5-2.6-.7-1-.2-.6c-.1-.2-.1-.5-.1-.7l.8-1.1.4-.1 1 .1.4.4.6 1.4 1 2.2 1.5 3 .5.9.2.8.1.3h.2v-.2l.2-1.8.2-2.3.2-2.9.1-.8.4-1 .8-.5.6.3.5.7-.1.5-.3 2-.6 3.1-.4 2.1h.2l.3-.3 1.1-1.4 1.9-2.4.8-.9 1-1 .6-.5h1.1l.8 1.2-.4 1.2-1.1 1.4-.9 1.2-1.3 1.7-.8 1.4.1.1h.2l2.9-.6 1.6-.3 1.9-.3.9.4.1.4-.3.8-2 .5-2.4.5-3.6.8-.1.1.1.1 1.6.2.7 0h1.7l3.1.2.8.5.5.6-.1.5-1.3.6-1.7-.4-4-1-1.4-.3h-.2v.1l1.2 1.1 2.2 2 2.8 2.6.1.6-.3.5-.3 0-2.4-1.8-.9-.8-2.1-1.8h-.1v.2l.5.7 2.5 3.8.1 1.2-.2.4-.7.2-.7-.1-1.5-2.1-1.5-2.3-1.2-2.1-.1.1-.7 7.8-.3.4-.8.3-.7-.5-.4-.8.4-1.8.5-2.1.3-1.7.3-2.1.2-.7v-.1h-.1l-1.5 2.1-2.3 3.1-1.8 1.9-.4.2-.8-.4.1-.7.4-.6 2.5-3.2 1.5-2 1-1.1v-.2h-.1L4 18.2l-1.2.2-.5-.5.1-.8.3-.3 2-1.4z"
      />
    </svg>
  );
}

const modelName = (m: string) => m.replace(/^claude-/, "Claude ").replace(/-(\d+)-(\d+)$/, " $1.$2").replace(/-/g, " ").replace(/\b([a-z])/g, (c) => c.toUpperCase());

function Chip({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return <span className={`rp-chip is-${tone}`}>{children}</span>;
}

function Quotes({ evidence, onOpen }: { evidence?: Evidence[]; onOpen: Open }) {
  if (!evidence?.length) return null;
  return (
    <div className="rp-ev">
      <h5>Quoted from the file</h5>
      <ul>
        {evidence.map((e, i) => (
          <li key={i}>
            <button type="button" onClick={() => onOpen(e.file, evidence, i)} aria-label={`Open ${e.file} at offset ${at(e)}`}>
              <pre><Lua code={e.quote} /></pre>
              <small>offset {at(e).toLocaleString("en-US")} · open in file</small>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

interface Item {
  id: string;
  title: string;
  question: string;
  label: string;
  tone: Tone;
  body: React.ReactNode;
}

function AccBody({ open, children }: { open: boolean; children: React.ReactNode }) {
  return (
    <div className="rp-abw" inert={!open}>
      <div className="rp-abin">
        <div className="rp-abody">{children}</div>
      </div>
    </div>
  );
}

function Inspector({ groups, sub }: { groups: { title: string; items: Item[] }[]; sub?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="rp-acc" aria-label={sub ?? "Findings"}>
      {groups.map((g) => (
        <section key={g.title} className="rp-ag">
          <h4>{g.title}</h4>
          <ul>
            {g.items.map((it) => {
              const on = open === it.id;
              return (
                <li key={it.id} className={`is-${it.tone}${on ? " is-open" : ""}`}>
                  <button type="button" className="rp-arow" aria-expanded={on} onClick={() => setOpen(on ? null : it.id)}>
                    <i className={`rp-dot is-${it.tone}`} aria-hidden="true" />
                    <span className="rp-at">
                      <b>{it.title}</b>
                      <small>{it.question}</small>
                    </span>
                    <Chip tone={it.tone}>{it.label}</Chip>
                    <span className="rp-chev" aria-hidden="true" />
                  </button>
                  <AccBody open={on}>{it.body}</AccBody>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

function ListBody({ id, f, onOpen, file }: { id: string; f: Finding | undefined; onOpen: Open; file: string }) {
  const items = (f?.items ?? []) as unknown[];
  if (!items.length) return null;
  return (
    <ul className="rp-sub">
      {items.map((raw, i) => {
        if (typeof raw === "string") return <li key={i}><code>{raw}</code></li>;
        const it = raw as Record<string, unknown> & { evidence?: Evidence[] };
        if (id === "ciphers") {
          const keyed = typeof it.key_bits === "number" && it.key_bits > 0;
          return (
            <li key={i}>
              <div className="rp-tags">
                <b>{humanize(String(it.data))}</b>
                <span>{humanize(String(it.kind))}</span>
                <span>{humanize(String(it.timing))}</span>
                {it.heavy === true && <span>Heavy</span>}
                <span>{keyed ? `${String(it.key_bits)}-bit key` : "No key"}</span>
                <Chip tone={it.exposed === true ? "weak" : "strong"}>{it.exposed === true ? "Exposed" : "Hidden"}</Chip>
              </div>
              {typeof it.bruteforce_how === "string" && <p className="rp-note">{it.bruteforce_how}</p>}
              <Quotes evidence={it.evidence} onOpen={onOpen} />
            </li>
          );
        }
        const quote = typeof it.quote === "string" ? it.quote : "";
        const ev: Evidence[] = quote ? [{ file: String(it.file ?? file), offset: at(it as unknown as Evidence), quote }] : [];
        return (
          <li key={i}>
            {typeof it.purpose === "string" && <p className="rp-note">{it.purpose}</p>}
            <Quotes evidence={ev} onOpen={onOpen} />
          </li>
        );
      })}
    </ul>
  );
}

const shortReason = (r: string) =>
  r
    .replace(/Weighted mean of the measured axes\s*\([^)]*\)/i, "Weighted axes")
    .replace(/,\s*\+(\d+)\s*because the agent did not recover[^.]*\.?/i, " · +$1 unrecovered")
    .replace(/\.\s*$/, "");

function SamplePanel({ sample, onOpen }: { sample: SampleReport; onOpen: Open }) {
  const rec = sample.checklist.recovery as (Finding & { scope?: string; behavior?: string }) | undefined;
  const [recLabel, recTone] = RECOVERY[rec?.scope ?? "unknown"] ?? ["Unknown", "neutral" as Tone];
  const compile = Object.entries(sample.compile ?? {}).filter(([, v]) => v);

  const itemFor = (id: string): Item => {
    const f = sample.checklist[id];
    if (LISTS[id]) {
      const count = ((f?.items ?? []) as unknown[]).length;
      return {
        id,
        title: LISTS[id].title,
        question: LISTS[id].question,
        label: count ? `${count} found` : "None",
        tone: "neutral",
        body: (
          <>
            {f?.note && <p className="rp-note">{f.note}</p>}
            {!count && <p className="rp-empty">{LISTS[id].empty}</p>}
            <ListBody id={id} f={f} onOpen={onOpen} file={sample.file} />
          </>
        ),
      };
    }
    const [label, tone] = answerOf(id, f);
    return {
      id,
      title: CHECKS[id].title,
      question: CHECKS[id].question,
      label,
      tone,
      body: (
        <>
          {f?.note && <p className="rp-note">{f.note}</p>}
          {id === "static_decode" && typeof f?.count_total === "number" && f.count_total > 0 && (
            <p className="rp-note">Decoded {String(f.count_decoded)} of {String(f.count_total)}{f.count_method ? `, ${String(f.count_method)}` : ""}.</p>
          )}
          {id === "static_decode" && typeof f?.method === "string" && <p className="rp-note rp-method">{f.method}</p>}
          <Quotes evidence={f?.evidence} onOpen={onOpen} />
        </>
      ),
    };
  };
  const groups = [
    ...GROUPS.map((g) => ({ title: g.title, items: g.keys.map(itemFor) })),
    {
      title: "Outcome",
      items: [
        {
          id: "recovery",
          title: "Blind recovery",
          question: "Could the judge work out what the script does from the file alone?",
          label: recLabel,
          tone: recTone,
          body: (
            <>
              {rec?.behavior && <p className="rp-note">{rec.behavior}</p>}
              <Quotes evidence={rec?.evidence} onOpen={onOpen} />
            </>
          ),
        },
      ],
    },
  ];

  const [axis, setAxis] = useState<string | null>(null);
  const axRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!axis) return;
    const down = (e: MouseEvent) => {
      if (!axRef.current?.contains(e.target as Node)) setAxis(null);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setAxis(null);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [axis]);

  return (
    <div className="rp-sample">
      <div className="rp-dash">
        <div className="rp-score">
          <small>Sample score</small>
          <b>{sample.overall.lower}</b>
          <p>{shortReason(sample.overall.reason)}</p>
        </div>
        <div className="rp-axgrid" ref={axRef}>
          {AXIS_ORDER.map((a) => {
            const v = sample.axes[a] ?? 0;
            return (
              <div key={a} className="rp-axw">
                <button type="button" className={`rp-ax${axis === a ? " is-on" : ""}`} style={{ "--ax": AXIS_COLORS[a] } as React.CSSProperties} aria-expanded={axis === a} onClick={() => setAxis(axis === a ? null : a)}>
                  <svg viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
                    <circle cx="22" cy="22" r="18" className="rp-ring-bg" />
                    <circle cx="22" cy="22" r="18" className="rp-ring" strokeDasharray={`${(v / 10) * 113.1} 113.1`} transform="rotate(-90 22 22)" />
                  </svg>
                  <span><small>{AXIS_TITLES[a]}</small><b>{v}<i>/10</i></b></span>
                </button>
                {axis === a && (
                  <div className="rp-pop" style={{ "--ax": AXIS_COLORS[a] } as React.CSSProperties} role="dialog" aria-label={`${AXIS_TITLES[a]} points`}>
                    <h5>How {AXIS_TITLES[a]} got {v}/10</h5>
                    <ul>
                      {reasonParts(sample.axisReasons[a]).map((p, i) => (
                        <li key={i}><span>{p.text}</span>{p.points && <b>{p.points}</b>}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <Inspector groups={groups} sub="Findings for this sample" />

      <div className="rp-file">
        <div className="rp-fmeta">
          <b>{sample.file}</b>
          <span>{formatBytes(sample.bytes)}</span>
          {sample.speed?.slowdown !== undefined && <span>{sample.speed.slowdown}x slower</span>}
          {sample.speed?.handlers !== undefined && <span>{sample.speed.handlers} handlers</span>}
          {compile.map(([k]) => <span key={k}>{k === "luau" ? "Luau" : k === "lua51" ? "Lua 5.1" : k === "lua54" ? "Lua 5.4" : k}</span>)}
        </div>
        <div className="rp-actions">
          <button type="button" className="mk-btn mk-btn-primary" onClick={() => onOpen(sample.file, [], 0)}>Read the sample</button>
          {sample.layer && <button type="button" className="mk-btn mk-btn-secondary" onClick={() => onOpen(sample.layer!, [], 0)}>Unwrapped layer</button>}
        </div>
        <code className="rp-sha">sha256 {sample.sha256}</code>
      </div>
    </div>
  );
}

export function ReportView({ report, color }: { report: Report; color: string }) {
  const [tab, setTab] = useState(0);
  const [viewer, setViewer] = useState<ViewerTarget | null>(null);
  const sample = report.samples[tab];

  const open: Open = (file, evidence, index) => {
    const same = evidence.filter((e) => e.file === file);
    setViewer({ file, evidence: same, index: evidence[index] ? same.indexOf(evidence[index]) : -1 });
  };

  const mutation = report.mutation;
  const stages = mutation.key_stages as unknown as { items?: { stage: string; same_in_all: boolean; evidence: Evidence[] }[]; note?: string } | undefined;
  const judged = new Date(report.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

  return (
    <div className="rp" style={{ "--c": color } as React.CSSProperties}>
      <section className="mk-section" aria-label="Judge">
        <div className="rp-judge">
          <span className="rp-jicon"><ClaudeMark size={22} /></span>
          <div>
            <b>Judged by {modelName(report.judge.model)}</b>
            <p>Every quote verified in the file · <time dateTime={report.createdAt}>{judged}</time></p>
          </div>
        </div>
      </section>

      <section className="mk-section" aria-label="Samples">
        <Title>Samples</Title>
        <div className="rp-picker" role="tablist">
          {report.samples.map((s, i) => (
            <button key={s.name} type="button" role="tab" aria-selected={tab === i} className={tab === i ? "is-on" : ""} onClick={() => setTab(i)}>
              <span className="rp-pk-meta">
                <small>Sample {i + 1}</small>
                <code>{s.name}</code>
              </span>
              <b>{s.overall.lower}</b>
            </button>
          ))}
        </div>
        <SamplePanel key={sample.name} sample={sample} onOpen={open} />
      </section>

      <section data-rv className="mk-section" aria-label="Builds compared">
        <Title>Builds compared</Title>
        <p className="mk-prose">Anything that stays the same across builds only has to be broken once.</p>
        <Inspector
          sub="Differences between builds"
          groups={[
            {
              title: "Between builds",
              items: [
                ...Object.keys(MUTATION).filter((id) => mutation[id]).map((id): Item => {
                  const f = mutation[id];
                  return {
                    id,
                    title: MUTATION[id].title,
                    question: MUTATION[id].question,
                    label: f.answer === true ? "Changes" : "Identical",
                    tone: f.answer === true ? "strong" : "weak",
                    body: (
                      <>
                        {f.note && <p className="rp-note">{f.note}</p>}
                        <Quotes evidence={f.evidence} onOpen={open} />
                      </>
                    ),
                  };
                }),
                {
                  id: "key_stages",
                  title: "Keyed stages",
                  question: "Do the encryption keys change per build?",
                  label: stages?.items?.length ? `${stages.items.length} stage${stages.items.length > 1 ? "s" : ""}` : "None",
                  tone: stages?.items?.length && stages.items.every((s) => !s.same_in_all) ? "strong" : "neutral",
                  body: (
                    <>
                      {stages?.note && <p className="rp-note">{stages.note}</p>}
                      {!!stages?.items?.length && (
                        <ul className="rp-sub">
                          {stages.items.map((s, i) => (
                            <li key={i}>
                              <div className="rp-tags"><b>{s.stage}</b><Chip tone={s.same_in_all ? "weak" : "strong"}>{s.same_in_all ? "Same keys" : "New keys per build"}</Chip></div>
                              <Quotes evidence={s.evidence} onOpen={open} />
                            </li>
                          ))}
                        </ul>
                      )}
                    </>
                  ),
                },
              ],
            },
          ]}
        />
      </section>

      {report.problems.length > 0 && (
        <section data-rv className="mk-section" aria-label="Rejected claims">
          <Title>Rejected by the checker</Title>
          <p className="mk-prose">Every finding needs a real quote from the file. These didn&apos;t match, so the checker threw them out and they didn&apos;t count toward the score.</p>
          <ul className="rp-problems">{report.problems.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </section>
      )}

      {viewer && <SampleViewer category={report.category} id={report.id} target={viewer} onClose={() => setViewer(null)} />}
    </div>
  );
}
