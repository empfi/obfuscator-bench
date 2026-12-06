import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FamilyLogo } from "@/components/bench/FamilyLogo";
import { EntryBreakdown } from "@/components/bench/EntryBreakdown";
import { ArrowSquareOut } from "@/components/icons";
import { AsciiArt } from "@/components/ui/AsciiArt";
import { CtaBanner } from "@/components/marketing/MarketingKit";
import { getBench } from "@/data/bench-source";
import { Faq } from "@/components/seo/Faq";
import { DiscordEmbed } from "@/components/seo/DiscordEmbed";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbs } from "@/lib/seo";
import {
  buildDetails,
  colorFor,
  entryLabel,
  entriesFor,
  entryHref,
  findEntry,
  logoFor,
} from "@/data/benchmarks";
import { findCategory } from "@/data/categories";
import { SITE } from "@/lib/site";

interface PageProps {
  params: Promise<{ category: string; slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const p = await params;
  const { entries } = await getBench();
  const entry = findEntry(entries, p.category, p.slug);
  const cat = findCategory(p.category);
  if (!entry || !cat) return {};
  const title = `${entryLabel(entry)} Benchmark Score: ${entry.score}`;
  const description = `${entryLabel(entry)} scores ${entry.score} in the ${cat.title.replace(" benchmarks", "")} benchmark. See speed, protection, anti-tamper, VM strength, tooling resistance and size results.`;
  return {
    title,
    description,
    alternates: { canonical: entryHref(entry), types: { "text/plain": "/llms.txt" } },
    openGraph: { url: entryHref(entry), title, description },
  };
}

export default async function ObfuscatorPage({ params }: PageProps) {
  const p = await params;
  const bench = await getBench();
  const entry = findEntry(bench.entries, p.category, p.slug);
  const cat = findCategory(p.category);
  if (!entry || !cat) notFound();
  const siblings = entriesFor(bench.entries, cat.id);
  const when = bench.byCategory[cat.id] ?? { updated: bench.updated, updatedLabel: bench.updatedLabel };

  const details = buildDetails(entry);
  const rank = siblings.indexOf(entry) + 1;
  const logo = logoFor(entry);
  const external = entry.url && /^https?:\/\//.test(entry.url);

  const leader = siblings[0];
  const summary = `${entryLabel(entry)} scores ${entry.score} in the ${cat.name} obfuscator benchmark and ranks #${rank} of ${siblings.length}${
    rank > 1 ? `, behind ${entryLabel(leader)} at ${leader.score}` : ", the highest score tested"
  }. It is a ${entry.kind.toLowerCase()} obfuscator, scored on speed, protection, anti-tamper, VM strength, tooling resistance and output size.`;
  const faq = [
    { q: `How good is ${entryLabel(entry)}?`, a: summary },
    { q: `Is ${entryLabel(entry)} free?`, a: `${entryLabel(entry)} is listed as ${entry.kind.toLowerCase()} in the ${cat.name} benchmark.` },
    { q: `What is the best ${cat.name} obfuscator?`, a: `${entryLabel(leader)} currently has the highest score at ${leader.score}. See the full ranking at ${SITE.url}/${cat.id}.` },
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Review",
    name: `${entryLabel(entry)} benchmark`,
    url: `${SITE.url}${entryHref(entry)}`,
    itemReviewed: { "@type": "SoftwareApplication", name: entry.name, applicationCategory: "SecurityApplication", softwareVersion: entry.version },
    reviewRating: { "@type": "Rating", ratingValue: entry.score, bestRating: 100, worstRating: 0 },
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
    datePublished: "2026-12-01",
    dateModified: when.updated,
    reviewBody: summary,
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <DiscordEmbed
        path={entryHref(entry)}
        title={`${entryLabel(entry)} Benchmark Score: ${entry.score}`}
        description={summary}
        imageAlt={`${entryLabel(entry)} score ${entry.score}`}
        accent={colorFor(entry)}
        buttons={[
          { label: `${cat.name} ranking`, url: `${SITE.url}/${cat.id}` },
          { label: "All benchmarks", url: SITE.url },
        ]}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: cat.name, path: `/${cat.id}` }, { name: entryLabel(entry), path: entryHref(entry) }])} />
      <section className="mk-section entry-hero has-art" style={{ "--c": colorFor(entry) } as React.CSSProperties}>
        <AsciiArt art={entry.name} color={colorFor(entry)} />
        <p className="crumbs">
          <Link href={`/${cat.id}`}>{cat.name}</Link> / {entry.name}
        </p>
        <div className="entry-head">
          <FamilyLogo className="bm-mlogo" src={logo} size={72} name={entry.name} color={colorFor(entry)} />
          <div>
            <h1 className="entry-title">
              {entry.name}
              {entry.version && <span> {entry.version}</span>}
            </h1>
            <p className="entry-meta">
              <span className="bm-tag">{entry.kind}</span>
              <span className="bm-tag">Rank #{rank} of {siblings.length}</span>
            </p>
          </div>
          <div className="entry-score"><b>{entry.score}</b><small>Overall score</small></div>
        </div>
        <p className="mk-prose entry-summary">{summary} <span>Last updated <time dateTime={when.updated}>{when.updatedLabel}</time>.</span></p>
        <div className="entry-actions">
          {entry.url && (
            <a
              className="mk-btn mk-btn-primary"
              href={entry.url}
              {...(external ? { target: "_blank", rel: "sponsored noopener noreferrer" } : {})}
            >
              <span>Visit {entry.name}</span>
              <ArrowSquareOut size={16} aria-hidden="true" />
              {entry.referral && <span className="bm-ref">Referral</span>}
            </a>
          )}
          <Link className="mk-btn mk-btn-secondary" href={`/${cat.id}`}>Compare all</Link>
        </div>
      </section>

      {details && (
        <section className="mk-section" aria-label={`${entry.name} score breakdown`} style={{ "--c": colorFor(entry) } as React.CSSProperties}>
          <EntryBreakdown entry={entry} details={details} />
          <p className="bm-note">
            Strongest at <b>{details.strongest.title}</b>, weakest at <b>{details.weakest.title}</b>.
          </p>
        </section>
      )}

      <Faq items={faq} subtitle={`About ${entryLabel(entry)}`} />
      <CtaBanner title="See how it stacks up" subtitle="Every obfuscator, scored the same way." href={`/${cat.id}`} label="Open the ranking" />
    </>
  );
}
