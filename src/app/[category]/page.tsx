import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideLinks } from "@/components/bench/GuidePage";
import { BenchmarkExplorer } from "@/components/bench/BenchmarkExplorer";
import { MethodBlock } from "@/components/bench/MethodBlock";
import { CtaBanner, MarketingHero, Section } from "@/components/marketing/MarketingKit";
import { Faq } from "@/components/seo/Faq";
import { SponsorCard } from "@/components/marketing/SponsorCard";
import { ResultsSummary } from "@/components/seo/ResultsSummary";
import { PLATFORM_COLORS } from "@/components/ui/PlatformLogo";
import { DiscordEmbed } from "@/components/seo/DiscordEmbed";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBench } from "@/data/bench-source";
import { BENCHMARKS_HERO, benchmarksStructuredData, entriesFor, entryHref, entryLabel, type BenchmarkEntry } from "@/data/benchmarks";
import { CATEGORIES, findCategory, showsCenturion, type Category } from "@/data/categories";
import { categoryFaq } from "@/data/faq";
import { breadcrumbs } from "@/lib/seo";
import { SITE } from "@/lib/site";

interface PageProps {
  params: Promise<{ category: string }>;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.id }));
}

function describe(cat: Category, all: readonly BenchmarkEntry[]) {
  const entries = entriesFor(all, cat.id);
  if (!entries.length) return cat.intro;
  const names = [...new Set(entries.map((e) => e.name))].slice(0, 4).join(", ");
  return `Which ${cat.name} obfuscator is best? Open benchmark of ${entries.length} versions including ${names}, scored on protection, speed and variety. Top result: ${entryLabel(entries[0])} (${entries[0].score}).`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const cat = findCategory((await params).category);
  if (!cat) return {};
  const { entries } = await getBench();
  const catEntries = entriesFor(entries, cat.id);
  const description = describe(cat, entries);
  const keywords = [
    `${cat.name} obfuscator`,
    `best ${cat.name} obfuscator`,
    `${cat.name} obfuscator benchmark`,
    `${cat.name} script protection`,
    ...new Set(catEntries.slice(0, 6).map((e) => e.name)),
  ];
  return {
    title: catEntries.length ? cat.seoTitle : `${cat.name} benchmarks coming soon`,
    ...(catEntries.length ? {} : { robots: { index: false, follow: true } }),
    description,
    keywords,
    alternates: { canonical: `/${cat.id}`, types: { "text/plain": "/llms.txt" } },
    openGraph: { type: "website", url: `/${cat.id}`, title: cat.seoTitle, description },
    twitter: { card: "summary_large_image", title: cat.seoTitle, description },
  };
}

export default async function CategoryPage({ params }: PageProps) {
  const cat = findCategory((await params).category);
  if (!cat) notFound();
  const bench = await getBench();
  const entries = entriesFor(bench.entries, cat.id);
  const when = bench.byCategory[cat.id] ?? { updated: bench.updated, updatedLabel: bench.updatedLabel };

  return (
    <>
      {entries.length > 0 && <JsonLd data={benchmarksStructuredData(bench.entries, when.updated, cat.id, cat.title, cat.intro)} />}
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: cat.name, path: `/${cat.id}` }])} />
      <DiscordEmbed
        path={`/${cat.id}`}
        title={cat.seoTitle}
        description={describe(cat, bench.entries)}
        imageAlt={`${cat.name} obfuscator ranking`}
        imageTag={`${when.updated}-${entries[0]?.score ?? ""}`}
        accent={PLATFORM_COLORS[cat.id]}
        buttons={[
          ...entriesFor(bench.entries, cat.id).slice(0, 3).map((e) => ({ label: entryLabel(e), url: `${SITE.url}/${cat.id}/${e.id}` })),
          { label: "All benchmarks", url: SITE.url },
        ]}
      />
      {entries.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Dataset",
            name: `${cat.name} obfuscator benchmark results`,
            description: describe(cat, bench.entries),
            url: `${SITE.url}/${cat.id}`,
            dateModified: when.updated,
            datePublished: "2026-12-01",
            keywords: [`${cat.name} obfuscator`, "obfuscator benchmark", ...entries.slice(0, 5).map((e) => e.name)],
            isAccessibleForFree: true,
            creator: { "@type": "Organization", name: SITE.name, url: SITE.url },
            variableMeasured: "Overall obfuscation benchmark score (0-100) across speed, protection, anti-tamper, VM strength, tooling resistance and variety",
            measurementTechnique: "Blind AI code analysis of three obfuscated builds per version with automated quote verification",
            distribution: { "@type": "DataDownload", encodingFormat: "text/plain", contentUrl: `${SITE.url}/llms-full.txt` },
            license: `${SITE.url}/${cat.id}`,
          }}
        />
      )}
      <MarketingHero
        art={cat.name}
        artColor={PLATFORM_COLORS[cat.id]}
        title={cat.title}
        intro={entries.length ? describe(cat, bench.entries) : cat.intro}
        actions={
          showsCenturion(`/${cat.id}`) ? [] : [{ href: "/roblox", label: "See the Roblox ranking" }]
        }
      />
      <Section id="ranking" title={BENCHMARKS_HERO.rankingHeading} subtitle={entries.length ? BENCHMARKS_HERO.rankingSub : "Not tested yet"}>
        {entries.length ? (
          <BenchmarkExplorer entries={entries} updatedLabel={when.updatedLabel} />
        ) : (
          <p className="mk-prose">
            The {cat.name} benchmark is being prepared. It will use the same six categories and the same scoring as the other rankings,
            so results stay comparable. In the meantime see the <Link href="/roblox" style={{ color: "var(--lp-blue)" }}>Roblox ranking</Link>.
          </p>
        )}
      </Section>
      {cat.id === "roblox" && entries.length > 0 && <Section title="Compare Roblox obfuscators"><GuideLinks entries={entries} /></Section>}
      {cat.id === "roblox" && <SponsorCard />}
      <ResultsSummary cat={cat} entries={entries} updated={when.updated} updatedLabel={when.updatedLabel} />
      {cat.id === "roblox" && <MethodBlock reportHref={entries[0]?.report ? `${entryHref(entries[0])}/report` : undefined} />}
      <Faq items={categoryFaq(cat, bench.entries, when.updatedLabel)} subtitle={`About the ${cat.name} benchmark`} />
      <CtaBanner
        title="Found one you like?"
        subtitle={entries.length ? "Click any bar for its full breakdown." : "Nothing has been tested here yet. Check back soon."}
        href="#ranking"
        label="Back to the ranking"
      />
    </>
  );
}
