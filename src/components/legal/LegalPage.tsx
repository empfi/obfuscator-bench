import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/seo/JsonLd";
import { LEGAL_UPDATED, type LegalDoc } from "@/data/legal";
import { formatUpdated } from "@/data/benchmarks";
import { breadcrumbs } from "@/lib/seo";

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    out.push(text.slice(last, m.index));
    const external = /^(https?:\/\/|mailto:)/.test(m[2]);
    out.push(
      external ? (
        <a key={m.index} href={m[2]} {...(m[2].startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}>{m[1]}</a>
      ) : (
        <Link key={m.index} href={m[2]}>{m[1]}</Link>
      ),
    );
    last = m.index + m[0].length;
  }
  out.push(text.slice(last));
  return out;
}

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <Reveal>
    <article className="lg">
      <JsonLd data={breadcrumbs([{ name: "Home", path: "/" }, { name: doc.title, path: `/${doc.slug}` }])} />
      <header data-rv-list>
        <h1>{doc.title}</h1>
        <p className="lg-meta">Last updated <time dateTime={LEGAL_UPDATED}>{formatUpdated(LEGAL_UPDATED)}</time></p>
        <p className="lg-intro">{doc.intro}</p>
      </header>
      {doc.sections.map((s) => (
        <section key={s.heading} data-rv>
          <h2>{s.heading}</h2>
          {s.paragraphs?.map((p) => <p key={p}>{inline(p)}</p>)}
          {s.list && <ul>{s.list.map((li) => <li key={li}>{inline(li)}</li>)}</ul>}
        </section>
      ))}
    </article>
    </Reveal>
  );
}
