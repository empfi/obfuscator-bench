import { Section } from "@/components/marketing/MarketingKit";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqPage, type FaqItem } from "@/lib/seo";

export function Faq({ items, title = "Frequently asked questions", subtitle }: { items: FaqItem[]; title?: string; subtitle?: string }) {
  return (
    <Section title={title} subtitle={subtitle}>
      <JsonLd data={faqPage(items)} />
      <div className="faq">
        {items.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
