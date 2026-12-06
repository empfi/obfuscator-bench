import { cache } from "react";
import { CDN_BASE } from "@/data/benchmarks";
import type { CategoryId } from "@/data/categories";

export interface Evidence {
  file: string;
  offset?: number;
  start?: number;
  quote: string;
  purpose?: string;
}

export interface Finding {
  answer?: string | boolean;
  note?: string;
  evidence?: Evidence[];
  items?: unknown[];
  [key: string]: unknown;
}

export interface SampleReport {
  name: string;
  file: string;
  bytes: number;
  layer?: string;
  sha256: string;
  overall: { lower: number; upper: number; reason: string };
  axes: Record<string, number>;
  axisReasons: Record<string, string>;
  compile?: Record<string, boolean>;
  speed?: { kind: string; handlers?: number; slowdown?: number; compares?: number; dispatch?: number; body?: number };
  exposed?: string[];
  checklist: Record<string, Finding>;
}

export interface Report {
  id: string;
  category: CategoryId;
  name: string;
  version: string;
  rank: number;
  score: number;
  createdAt: string;
  rubric: string;
  platform: string;
  judge: { model: string; method: string };
  axes: Record<string, number>;
  mutation: Record<string, Finding & { items?: { stage: string; same_in_all: boolean; evidence: Evidence[] }[] }>;
  problems: string[];
  samples: SampleReport[];
}

export const reportUrl = (category: CategoryId, id: string) => `${process.env.BENCH_DATA_BASE ?? CDN_BASE}/${category}/reports/${id}.json`;
export const sampleUrl = (category: string, id: string, file: string) => `${process.env.NEXT_PUBLIC_SAMPLE_BASE ?? CDN_BASE}/${category}/samples/${id}/${file}`;

export const getReport = cache(async (category: CategoryId, id: string): Promise<Report | null> => {
  try {
    const res = await fetch(reportUrl(category, id), { signal: AbortSignal.timeout(5000), cf: { cacheTtl: 60, cacheEverything: true } } as RequestInit);
    if (!res.ok) return null;
    const json = (await res.json()) as Report;
    return json && Array.isArray(json.samples) && json.samples.length ? json : null;
  } catch {
    return null;
  }
});

export type Tone = "strong" | "weak" | "neutral";

export const AXIS_ORDER = ["speed", "protection", "anti_tamper", "vm_strength", "tooling", "variety"] as const;
export const AXIS_TITLES: Record<string, string> = {
  speed: "Speed",
  protection: "Protection",
  anti_tamper: "Anti-tamper",
  vm_strength: "VM strength",
  tooling: "Tooling resistance",
  variety: "Variety",
};

interface Meta {
  title: string;
  question: string;
  answers: Record<string, [label: string, tone: Tone]>;
}

export const CHECKS: Record<string, Meta> = {
  logic_form: {
    title: "Program form",
    question: "What does the protected program run as?",
    answers: { bytecode_vm: ["Bytecode VM", "strong"], transformed_source: ["Transformed source", "weak"] },
  },
  dispatch: {
    title: "Dispatch",
    question: "How does the interpreter pick the next operation?",
    answers: { opcode_tree: ["Opcode tree", "neutral"], not_applicable: ["Not applicable", "neutral"] },
  },
  operand_decoding: {
    title: "Operand decoding",
    question: "When are instruction operands decoded?",
    answers: {
      decoded_at_run_time: ["Decoded at run time", "strong"],
      rewritten_at_run_time: ["Rewritten at run time", "strong"],
      decoded_on_load: ["Decoded on load", "neutral"],
      plain: ["Plain", "weak"],
      not_applicable: ["Not applicable", "neutral"],
    },
  },
  fused_handlers: {
    title: "Fused handlers",
    question: "Does one handler run several operations at once?",
    answers: { true: ["Yes", "strong"], false: ["No", "weak"] },
  },
  duplicate_handlers: {
    title: "Duplicate handlers",
    question: "Is the same operation implemented more than once?",
    answers: { true: ["Yes", "strong"], false: ["No", "weak"] },
  },
  loader_flattened: {
    title: "Flattened loader",
    question: "Is the deserializer hidden behind a state machine?",
    answers: { true: ["Yes", "strong"], false: ["No", "weak"] },
  },
  bytecode_cipher: {
    title: "Bytecode cipher",
    question: "How is the bytecode protected at rest?",
    answers: { layered: ["Layered", "strong"], encoding_only: ["Encoding only", "weak"], not_applicable: ["Not applicable", "neutral"] },
  },
  string_cipher: {
    title: "String cipher",
    question: "How are program strings protected?",
    answers: {
      decrypted_at_use: ["Decrypted at use", "strong"],
      position_keyed: ["Position keyed", "strong"],
      encoding_only: ["Encoding only", "weak"],
      plaintext: ["Plaintext", "weak"],
    },
  },
  static_decode: {
    title: "Static decode",
    question: "Could the judge decode the payload without running it?",
    answers: { not_decoded: ["Not decoded", "strong"], decoded: ["Decoded", "weak"] },
  },
  anti_tamper: {
    title: "Anti-tamper",
    question: "What happens when the script is modified?",
    answers: { hidden_binding: ["Hidden binding", "strong"], readable_checks: ["Readable checks", "neutral"], none_found: ["None found", "weak"] },
  },
  rewriting: {
    title: "Rewriting",
    question: "Is code rewritten while it runs?",
    answers: { once: ["Once", "strong"], none: ["None", "neutral"] },
  },
};

export const LISTS: Record<string, { title: string; question: string; empty: string }> = {
  ciphers: { title: "Ciphers", question: "Which ciphers protect the data?", empty: "No ciphers found." },
  exposed_plaintext: { title: "Exposed plaintext", question: "What is readable in the output?", empty: "Nothing readable." },
  exposed_checks: { title: "Exposed checks", question: "Which integrity checks can be read?", empty: "No readable checks." },
  opt_out: { title: "Unprotected code", question: "Which program logic sits outside the VM?", empty: "Everything is inside the VM." },
};

export const MUTATION: Record<string, { title: string; question: string }> = {
  loader_differs: { title: "Loader", question: "Does the loader change between builds?" },
  operand_layout_differs: { title: "Operand layout", question: "Does the operand layout change?" },
  opcode_numbering_differs: { title: "Opcode numbering", question: "Are opcodes renumbered per build?" },
};

export const RECOVERY: Record<string, [string, Tone]> = {
  application: ["Program recovered", "weak"],
  partial_application: ["Partly recovered", "weak"],
  wrapper_only: ["Wrapper only", "strong"],
  unknown: ["Nothing recovered", "strong"],
};

export const answerKey = (v: unknown) => String(v);
export const humanize = (s: string) => s.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());

export function answerOf(check: string, f: Finding | undefined): [string, Tone] {
  if (!f) return ["No data", "neutral"];
  const hit = CHECKS[check]?.answers[answerKey(f.answer)];
  return hit ?? [humanize(answerKey(f.answer)), "neutral"];
}

/** Splits a reason like "string cipher decrypted at use +4; 0 exposed plaintext items +3" into labelled parts. */
export function reasonParts(reason: string | undefined) {
  if (!reason) return [];
  return reason
    .split(/;\s+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => {
      const m = p.match(/^(.*?)\s+([+-]\d+(?:\.\d+)?)$/);
      return m ? { text: m[1], points: m[2] } : { text: p, points: "" };
    });
}

export const formatBytes = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
