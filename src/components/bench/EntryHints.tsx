import { Dollar, EyeClosed, Gift, GitBranch, Trophy } from "@/components/icons";
import type { EntryKind } from "@/data/benchmarks";

const KINDS = {
  Paid: { icon: Dollar, tip: "Paid: needs a purchase or subscription" },
  Free: { icon: Gift, tip: "Free: no payment needed" },
  Open: { icon: GitBranch, tip: "Open source: the code is public" },
  Private: { icon: EyeClosed, tip: "Private: not publicly available" },
} as const;

function Hint({ tip, tone, children }: { tip: string; tone: string; children: React.ReactNode }) {
  return (
    <span className={`hint is-${tone}`} tabIndex={0} role="img" aria-label={tip} data-tip={tip}>
      {children}
    </span>
  );
}

export function EntryHints({ kind, rank, total }: { kind: EntryKind; rank: number; total: number }) {
  const k = KINDS[kind];
  return (
    <span className="entry-meta">
      <Hint tip={k.tip} tone={kind.toLowerCase()}><k.icon size={18} aria-hidden /></Hint>
      <Hint tip={`Ranked #${rank} of ${total}`} tone="rank"><Trophy size={18} aria-hidden /><b>{rank}</b></Hint>
    </span>
  );
}
