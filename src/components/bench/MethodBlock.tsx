import Link from "next/link";
import { GithubLogo } from "@/components/icons";
import { Section } from "@/components/marketing/MarketingKit";
import { BENCHMARK_METHOD } from "@/data/benchmarks";

export function MethodBlock({ reportHref }: { reportHref?: string }) {
  const m = BENCHMARK_METHOD;
  return (
    <Section title={m.heading} subtitle={m.sub}>
      <p className="mk-prose">{m.text}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
        {reportHref && (
          <Link className="mk-btn mk-btn-primary" href={reportHref}>
            <span>{m.cta}</span>
          </Link>
        )}
        <a
          className="mk-btn"
          href="https://github.com/empfi/umbra-benchmark-roblox"
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: "inline-flex", alignItems: "center", gap: 8 }}
        >
          <GithubLogo size={16} aria-hidden="true" />
          <span>Benchmark source</span>
        </a>
      </div>
    </Section>
  );
}
