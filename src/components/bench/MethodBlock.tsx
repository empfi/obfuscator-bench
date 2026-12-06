import { GithubLogo } from "@/components/icons";
import { Section } from "@/components/marketing/MarketingKit";
import { BENCHMARK_METHOD } from "@/data/benchmarks";

export function MethodBlock() {
  const m = BENCHMARK_METHOD;
  return (
    <Section title={m.heading} subtitle={m.sub}>
      <p className="mk-prose">{m.text}</p>
      {m.repoUrl ? (
        <a className="mk-btn mk-btn-primary" href={m.repoUrl} target="_blank" rel="noopener noreferrer">
          <GithubLogo size={18} weight="bold" aria-hidden="true" />
          <span>{m.cta}</span>
        </a>
      ) : (
        <span className="mk-btn mk-btn-secondary is-soon" aria-disabled="true">
          <GithubLogo size={18} weight="bold" aria-hidden="true" />
          <span>{m.cta}</span>
          <small>{m.soon}</small>
        </span>
      )}
    </Section>
  );
}
