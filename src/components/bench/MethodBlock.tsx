import Link from "next/link";
import { Section } from "@/components/marketing/MarketingKit";
import { BENCHMARK_METHOD } from "@/data/benchmarks";

export function MethodBlock({ reportHref }: { reportHref?: string }) {
  const m = BENCHMARK_METHOD;
  return (
    <Section title={m.heading} subtitle={m.sub}>
      <p className="mk-prose">{m.text}</p>
      {reportHref && (
        <Link className="mk-btn mk-btn-primary" href={reportHref}>
          <span>{m.cta}</span>
        </Link>
      )}
    </Section>
  );
}
