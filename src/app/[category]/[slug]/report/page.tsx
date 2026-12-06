import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FamilyLogo } from "@/components/bench/FamilyLogo";
import { EntryHints } from "@/components/bench/EntryHints";
import { Reveal } from "@/components/ui/Reveal";
import { ReportView } from "@/components/report/ReportView";
import { AsciiArt } from "@/components/ui/AsciiArt";
import { DiscordEmbed } from "@/components/seo/DiscordEmbed";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBench } from "@/data/bench-source";
import { colorFor, entryHref, entryLabel, findEntry, logoFor } from "@/data/benchmarks";
import { findCategory } from "@/data/categories";
import { getReport } from "@/data/report";
import { breadcrumbs } from "@/lib/seo";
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
  const title = `${entryLabel(entry)} ${cat.name} Obfuscator Report & Code Analysis`;
  const description = `Full report for ${entryLabel(entry)} (score ${entry.score}/100): every finding with quoted lines from the obfuscated builds, axis scores and build-to-build variety.`;
  const keywords = [
    entry.name,
    entryLabel(entry),
    `${entry.name} report`,
    `${entry.name} analysis`,
    `${entry.name} deobfuscation`,
    `${entry.name} ${cat.name} obfuscator`,
  ];
  return {
    title,
    description,
    keywords,
    alternates: { canonical: `${entryHref(entry)}/report`, types: { "text/plain": "/llms.txt" } },
    openGraph: { type: "article", url: `${entryHref(entry)}/report`, title, description },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: PageProps) {
  const p = await params;
  const bench = await getBench();
  const entry = findEntry(bench.entries, p.category, p.slug);
  const cat = findCategory(p.category);
  if (!entry || !cat) notFound();
  const report = await getReport(cat.id, entry.id);
  if (!report) notFound();

  const color = colorFor(entry);
  const found = report.samples.length;
  const total = bench.entries.filter((e) => e.category === cat.id).length;
  const reportUrl = `${SITE.url}${entryHref(entry)}/report`;

  const reportStructuredData = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: `${entryLabel(entry)} ${cat.name} Obfuscator Report`,
    description: `Blind AI code analysis of ${found} obfuscated builds of ${entryLabel(entry)} (score ${entry.score}/100, rank #${report.rank} of ${total}).`,
    url: reportUrl,
    mainEntityOfPage: reportUrl,
    datePublished: "2026-12-01",
    dateModified: report.createdAt,
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    about: {
      "@type": "SoftwareApplication",
      name: entry.name,
      applicationCategory: "SecurityApplication",
      ...(entry.version ? { softwareVersion: entry.version } : {}),
    },
    isPartOf: { "@type": "WebSite", name: SITE.name, url: SITE.url },
  };

  return (
    <Reveal>
      <JsonLd data={reportStructuredData} />
      <DiscordEmbed
        path={`${entryHref(entry)}/report`}
        title={`${entryLabel(entry)} Report`}
        description={`Claude read ${found} obfuscated builds of ${entryLabel(entry)} blind. Score: ${entry.score} (Rank #${report.rank} of ${total}). Every finding and quoted line is public.`}
        imageAlt={`${entryLabel(entry)} report — score ${entry.score}`}
        imageTag={`${report.createdAt}-${entry.score}`}
        accent={color}
        buttons={[
          { label: "Score breakdown", url: `${SITE.url}${entryHref(entry)}` },
          { label: `${cat.name} ranking`, url: `${SITE.url}/${cat.id}` },
        ]}
      />
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: cat.name, path: `/${cat.id}` }, { name: entryLabel(entry), path: entryHref(entry) }, { name: "Report", path: `${entryHref(entry)}/report` }])} />
      <section data-rv-list className="mk-section entry-hero rp-hero has-art" style={{ "--c": color } as React.CSSProperties}>
        <AsciiArt art={entry.name} color={color} />
        <p className="crumbs">
          <span><Link href={`/${cat.id}`}>{cat.name}</Link> / <Link href={entryHref(entry)}>{entry.name}</Link> / Report</span>
          <EntryHints kind={entry.kind} rank={report.rank} total={bench.entries.filter((e) => e.category === cat.id).length} />
        </p>
        <div className="entry-head">
          <FamilyLogo className="bm-mlogo" src={logoFor(entry)} size={72} name={entry.name} color={color} />
          <div>
            <h1 className="entry-title">
              Report
              <span> {entryLabel(entry)}</span>
            </h1>
          </div>
          <div className="entry-score"><b>{entry.score}</b><small>Overall score</small></div>
        </div>
        <p className="mk-prose entry-summary">
          Claude read {found} obfuscated builds of {entryLabel(entry)} without ever seeing the original script. Every finding below quotes the file it came from, and anything the checker couldn&apos;t find was dropped. Click any quote to inspect it in place.
        </p>
        <div className="entry-actions">
          <Link className="mk-btn mk-btn-secondary" href={entryHref(entry)}>Back to score</Link>
        </div>
      </section>
      <ReportView report={report} color={color} />
    </Reveal>
  );
}
