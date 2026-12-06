import Link from "next/link";
import type { Metadata } from "next";
import { FamilyLogo } from "@/components/bench/FamilyLogo";
import { ArrowRight } from "@/components/icons";
import { CategoryGrid } from "@/components/marketing/CategoryGrid";
import { Creators } from "@/components/marketing/Creators";
import { CtaBanner, MarketingHero, Section, Steps } from "@/components/marketing/MarketingKit";
import { PLATFORM_COLORS, PlatformLogo } from "@/components/ui/PlatformLogo";
import { Faq } from "@/components/seo/Faq";
import { DiscordEmbed } from "@/components/seo/DiscordEmbed";
import { JsonLd } from "@/components/seo/JsonLd";
import { getBench } from "@/data/bench-source";
import { METHOD_STEPS, colorFor, entriesFor, entryLabel, logoFor } from "@/data/benchmarks";
import { CATEGORIES } from "@/data/categories";
import { homeFaq } from "@/data/faq";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Obfuscator Bench: Open Obfuscator Benchmarks for Roblox, Luau & Lua" },
  description: SITE.description,
  alternates: { canonical: "/", types: { "text/plain": "/llms.txt" } },
  openGraph: { type: "website", url: "/", title: "Obfuscator Bench: Open Obfuscator Benchmarks", description: SITE.description },
  twitter: { card: "summary_large_image", title: "Obfuscator Bench: Open Obfuscator Benchmarks", description: SITE.description },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      description: SITE.description,
      inLanguage: "en",
      publisher: { "@id": `${SITE.url}/#org` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#org`,
      name: SITE.name,
      url: SITE.url,
      logo: `${SITE.url}/brand/mark.png`,
      sameAs: [
        "https://github.com/empfi/obfuscator-bench",
        "https://github.com/empfi/umbra-benchmark-roblox",
      ],
    },
  ],
};

export default async function HomePage() {
  const { entries } = await getBench();
  return (
    <>
      <JsonLd data={structuredData} />
      <DiscordEmbed
        path="/"
        title="Obfuscator Bench: Open Obfuscator Benchmarks"
        description={SITE.description}
        imageAlt="Obfuscator Bench"
        buttons={CATEGORIES.map((c) => ({ label: `${c.name} benchmarks`, url: `${SITE.url}/${c.id}` }))}
      />
      <MarketingHero
        art={"BENCH"}
        title="Open benchmarks for code obfuscators"
        intro="We run Roblox, Luau and Lua obfuscators through the same test and publish what we find, quotes included. No black box score. You can read how each one got its number."
        actions={[
          { href: "#benchmarks", label: "Choose a benchmark" },
        ]}
      />

      <Section id="benchmarks" title="Pick a benchmark" subtitle="Start with the platform you write for">
        <CategoryGrid>
          {CATEGORIES.map((c) => {
            const top = entriesFor(entries, c.id)[0];
            return (
              <li key={c.id}>
                <Link href={`/${c.id}`} className="cat-card" style={{ "--c": PLATFORM_COLORS[c.id] } as React.CSSProperties}>
                  <span className="cat-logo" style={{ "--pc": PLATFORM_COLORS[c.id] } as React.CSSProperties}><PlatformLogo id={c.id} /></span>
                  <h3>{c.name}</h3>
                  <p>{c.blurb}</p>
                  <span className="cat-foot">
                    {top ? (
                      <>
                        <FamilyLogo className="cat-leader-logo" src={logoFor(top)} size={20} name={top.name} color={colorFor(top)} />
                        <span>Leader: {entryLabel(top)} · {top.score}</span>
                      </>
                    ) : (
                      <span>Coming soon</span>
                    )}
                    <ArrowRight size={16} aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </CategoryGrid>
      </Section>

      <Section title="How we score" subtitle="Blind, and with receipts">
        <Steps items={METHOD_STEPS} />
        <p className="mk-prose" style={{ marginTop: 18 }}>
          The Roblox benchmark runner is open source on{" "}
          <a href="https://github.com/empfi/umbra-benchmark-roblox" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          .
        </p>
      </Section>

      <Section title="The Creators" subtitle="Who makes this">
        <Creators />
      </Section>

      <Faq items={homeFaq(entries)} />

      <CtaBanner
        title="Still deciding?"
        subtitle="Put them side by side, then read the reports behind the scores."
        href="/#benchmarks"
        label="Choose a benchmark"
      />
    </>
  );
}
