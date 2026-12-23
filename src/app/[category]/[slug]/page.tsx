import { guides, guideMetadata, productSlug } from "@/data/guides";
import { GuidePage } from "@/components/bench/GuidePage";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FamilyLogo } from "@/components/bench/FamilyLogo";
import { Reveal } from "@/components/ui/Reveal";
import { EntryHints } from "@/components/bench/EntryHints";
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
  const guide = guides(entries).find(g => g.path === `/${p.category}/${p.slug}`);
  if (guide) return guideMetadata(guide);
  const entry = findEntry(entries, p.category, p.slug);
  const cat = findCategory(p.category);
  if (!entry || !cat) return {};
  const leader = entriesFor(entries, cat.id)[0];
  const title = `${entryLabel(entry)} ${cat.name} Obfuscator Benchmark (${entry.score}/100)`;
  const description = `${entryLabel(entry)} scored ${entry.score}/100 in the ${cat.name} benchmark. Speed, protection, anti-tamper, VM strength, tooling resistance and variety.`;
  const keywords = [
    entry.name,
    entryLabel(entry),
    `${entry.name} ${cat.name} obfuscator`,
    `${entry.name} benchmark`,
    `${entry.name} review`,
    `${cat.name} obfuscator`,
    ...(leader && leader.id !== entry.id ? [`${entry.name} vs ${leader.name}`] : []),
  ];
  return {
    title,
    description,
    keywords,
    alternates: { canonical: entryHref(entry), types: { "text/plain": "/llms.txt" } },
    openGraph: { type: "article", url: entryHref(entry), title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ObfuscatorPage({ params }: PageProps) {
  const p = await params;
  const bench = await getBench();
  const pages = guides(bench.entries);
  const guide = pages.find(g => g.path === `/${p.category}/${p.slug}`);
  if (guide) return <GuidePage guide={guide} bench={bench} />;
  const entry = findEntry(bench.entries, p.category, p.slug);
  const cat = findCategory(p.category);
  if (!entry || !cat) notFound();
  const product = pages.find(g => g.kind === "product" && g.path === `/${cat.id}/${productSlug(entry.name)}`);
  const siblings = entriesFor(bench.entries, cat.id);
  const when = bench.byCategory[cat.id] ?? { updated: bench.updated, updatedLabel: bench.updatedLabel };

  const details = buildDetails(entry);
  const rank = siblings.indexOf(entry) + 1;
  const logo = logoFor(entry);
  const external = entry.url && /^https?:\/\//.test(entry.url);

  const leader = siblings[0];
  const summary = `${entryLabel(entry)} scored ${entry.score} in the ${cat.name} benchmark — #${rank} out of ${siblings.length}${
    rank > 1 ? `, behind ${entryLabel(leader)} at ${leader.score}` : ", the highest we tested"
  }. It's a ${entry.kind.toLowerCase()} obfuscator.`;
  const faq = [
    { q: `How good is ${entryLabel(entry)}?`, a: summary },
    { q: `Is ${entryLabel(entry)} free?`, a: `${entryLabel(entry)} is listed as ${entry.kind.toLowerCase()} in the ${cat.name} benchmark.` },
    ...(details
      ? [
          {
            q: `What are ${entryLabel(entry)}'s strengths and weaknesses?`,
            a: `Strongest at ${details.strongest.title} and weakest at ${details.weakest.title}. Axis scores (out of 10): ${details.scores.map((s) => `${s.title} ${s.score}`).join(", ")}.`,
          },
        ]
      : []),
    ...(entry.report
      ? [
          {
            q: `Where can I read the full analysis for ${entryLabel(entry)}?`,
            a: `The full report with quoted lines from three obfuscated builds is public at ${SITE.url}${entryHref(entry)}/report.`,
          },
        ]
      : []),
    { q: `What is the best ${cat.name} obfuscator?`, a: `${entryLabel(leader)} currently has the highest score at ${leader.score}. See the full ranking at ${SITE.url}/${cat.id}.` },
  ];

  const isFree = entry.kind === "Free" || entry.kind === "Open";
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Review",
    name: `${entryLabel(entry)} ${cat.name} obfuscator benchmark`,
    url: `${SITE.url}${entryHref(entry)}`,
    itemReviewed: {
      "@type": "SoftwareApplication",
      name: entry.name,
      applicationCategory: "SecurityApplication",
      operatingSystem: cat.id === "roblox" ? "Roblox" : "Cross-platform",
      ...(entry.version ? { softwareVersion: entry.version } : {}),
      ...(external ? { url: entry.url } : {}),
      ...(isFree ? { offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } } : {}),
      ...(details
        ? {
            additionalProperty: details.scores.map((s) => ({
              "@type": "PropertyValue",
              name: s.title,
              value: s.score,
              maxValue: 10,
            })),
          }
        : {}),
    },
    reviewRating: { "@type": "Rating", ratingValue: entry.score, bestRating: 100, worstRating: 0 },
    ...(details
      ? {
          positiveNotes: {
            "@type": "ItemList",
            itemListElement: [{ "@type": "ListItem", position: 1, name: `Strongest at ${details.strongest.title}` }],
          },
          negativeNotes: {
            "@type": "ItemList",
            itemListElement: [{ "@type": "ListItem", position: 1, name: `Weakest at ${details.weakest.title}` }],
          },
        }
      : {}),
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
    datePublished: "2026-12-01",
    dateModified: when.updated,
    reviewBody: summary,
  };

  return (
    <Reveal>
      <JsonLd data={structuredData} />
      <DiscordEmbed
        path={entryHref(entry)}
        title={`${entryLabel(entry)} Benchmark Score: ${entry.score}`}
        description={summary}
        imageAlt={`${entryLabel(entry)} score ${entry.score}`}
        imageTag={`${when.updated}-${entry.score}`}
        accent={colorFor(entry)}
        buttons={[
          { label: `${cat.name} ranking`, url: `${SITE.url}/${cat.id}` },
          { label: "All benchmarks", url: SITE.url },
        ]}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: cat.name, path: `/${cat.id}` }, { name: entryLabel(entry), path: entryHref(entry) }])} />
      <section data-rv-list className="mk-section entry-hero has-art" style={{ "--c": colorFor(entry) } as React.CSSProperties}>
        <AsciiArt art={entry.name} color={colorFor(entry)} />
        <p className="crumbs">
          <span><Link href={`/${cat.id}`}>{cat.name}</Link> / {product ? <Link href={product.path}>{entry.name}</Link> : entry.name}</span>
          <EntryHints kind={entry.kind} rank={rank} total={siblings.length} />
        </p>
        <div className="entry-head">
          <FamilyLogo className="bm-mlogo" src={logo} size={72} name={entry.name} color={colorFor(entry)} />
          <div>
            <h1 className="entry-title">
              {entry.name}
              {entry.version && <span> {entry.version}</span>}
            </h1>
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
          {entry.report && <Link className="mk-btn mk-btn-secondary" href={`${entryHref(entry)}/report`}>Report</Link>}
          <Link className="mk-btn mk-btn-secondary" href={`/${cat.id}`}>Compare all</Link>
        </div>
      </section>

      {details && (
        <section data-rv className="mk-section" aria-label={`${entry.name} score breakdown`} style={{ "--c": colorFor(entry) } as React.CSSProperties}>
          <EntryBreakdown entry={entry} details={details} />
          <p className="bm-note">
            Strongest at <b>{details.strongest.title}</b>, weakest at <b>{details.weakest.title}</b>.
          </p>
        </section>
      )}

      <Faq items={faq} subtitle={`About ${entryLabel(entry)}`} />
      <CtaBanner title="See how it stacks up" subtitle="Every obfuscator, scored the same way." href={`/${cat.id}`} label="Open the ranking" />
    </Reveal>
  );
}
