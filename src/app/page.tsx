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
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", title: "Obfuscator Bench: Open Obfuscator Benchmarks", description: SITE.description },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE.url}/#website`, url: SITE.url, name: SITE.name, description: SITE.description, inLanguage: "en" },
    { "@type": "Organization", "@id": `${SITE.url}/#org`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/brand/mark.png` },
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
        intro="Roblox, Luau and Lua obfuscators ranked on protection, speed and output size. Every tool gets the same tests, so you can check the numbers yourself."
        actions={[
          { href: "#benchmarks", label: "Choose a benchmark" },
        ]}
      />

      <Section id="benchmarks" title="Pick a benchmark" subtitle="One page per kind of obfuscator">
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

      <Section title="Built to be checked" subtitle="Four rules behind every score">
        <Steps items={METHOD_STEPS} />
      </Section>

      <Section title="The Creators" subtitle="The people behind Obfuscator Bench">
        <Creators />
      </Section>

      <Faq items={homeFaq(entries)} />

      <CtaBanner
        title="Pick the obfuscator that fits your script"
        subtitle="Compare protection, speed and size side by side before you commit."
        href="/#benchmarks"
        label="Choose a benchmark"
      />
    </>
  );
}
