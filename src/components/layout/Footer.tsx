import Link from "next/link";
import { getBench } from "@/data/bench-source";
import { guides } from "@/data/guides";
import { CATEGORIES } from "@/data/categories";
import { LEGAL_DOCS } from "@/data/legal";
import { ArrowRight, GithubLogo } from "@/components/icons";
import { SITE } from "@/lib/site";
import { BackToTop } from "./BackToTop";
import { FooterWordmark } from "./FooterWordmark";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { href: "/", label: "Home" },
      { href: "/methodology", label: "Methodology" },
      { href: "/updates.xml", label: "Benchmark updates (RSS)" },
      ...CATEGORIES.map((c) => ({ href: `/${c.id}`, label: `${c.name} benchmarks` })),
    ],
  },
];

export async function Footer() {
  const { entries } = await getBench();
  const columns = [
    ...COLUMNS,
    { title: "Obfuscators", links: guides(entries).filter(g => g.kind === "product").map(g => ({ href: g.path, label: g.rows[0].name })) },
    { title: "Legal", links: LEGAL_DOCS.map((d) => ({ href: `/${d.slug}`, label: d.title.replace("Advertising and Affiliate Disclosure", "Disclosure") })) },
  ];
  return (
    <footer data-app-footer="true" className="site-footer">
      <div className="ft-top">
        <div className="ft-lead">
          <h2>Compare obfuscators before you commit.</h2>
          <Link href="/#benchmarks" className="ft-cta">
            Choose a benchmark <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <nav className="ft-cols" aria-label="Footer">
          {columns.map((col) => (
            <div key={col.title} className="ft-col">
              <h3>{col.title}</h3>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    {l.href.startsWith("http") ? (
                      <a href={l.href} target="_blank" rel="noopener noreferrer" className="footer-link">{l.label}</a>
                    ) : (
                      <Link href={l.href} className="footer-link">{l.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <FooterWordmark />
      <div style={{ textAlign: "center", marginTop: -20, marginBottom: 16 }}>
        <a
          href="https://github.com/empfi/obfuscator-bench"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
          style={{ fontSize: 13, display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          ...is
          <GithubLogo size={14} aria-hidden="true" />
          opensource
        </a>
      </div>

      <div className="ft-bottom">
        <span>© {SITE.year} {SITE.name}</span>
        <p>Independent benchmarks, not endorsed by Roblox Corporation or any obfuscator listed. Some links to paid tools are referral links.</p>
        <BackToTop />
      </div>
    </footer>
  );
}
