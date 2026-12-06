"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { ArrowRight } from "@/components/icons";
import { AsciiArt } from "@/components/ui/AsciiArt";
import { BarField } from "@/components/ui/BarField";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useBlurEntrance } from "@/lib/motion";

interface StartPillProps {
  href: string;
  label: string;
  external?: boolean;
}

export function StartPill({ href, label, external }: StartPillProps) {
  const content = (
    <>
      {label}
      <span className="fx-cta-ic" aria-hidden="true">
        <ArrowRight size={18} />
        <ArrowRight size={18} />
      </span>
    </>
  );
  if (external) {
    return (
      <a href={href} className="fx-cta" target="_blank" rel="sponsored noopener noreferrer">{content}</a>
    );
  }
  if (href.startsWith("#")) {
    const id = href.slice(1);
    return (
      <a
        href={href}
        className="fx-cta"
        onClick={(e) => {
          const target = document.getElementById(id);
          if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
            if (window.location.hash !== href) {
              history.pushState(null, "", href);
            }
          }
        }}
      >
        {content}
      </a>
    );
  }
  return <Link href={href} className="fx-cta">{content}</Link>;
}

export interface HeroAction {
  href: string;
  label: string;
  external?: boolean;
  primary?: boolean;
}

interface MarketingHeroProps {
  title: string;
  intro?: string;
  actions?: HeroAction[];
  art?: string;
  artColor?: string;
}

export function MarketingHero({ title, intro, actions = [], art, artColor }: MarketingHeroProps) {
  const ref = useRef<HTMLDivElement>(null);
  useBlurEntrance(ref, { y: 25, blur: 10, duration: 0.8 });

  return (
    <section className="mk-hero">
      {art && <AsciiArt art={art} color={artColor} />}
      <div className="mk-hero-inner" ref={ref}>
        <h1>{title}</h1>
        {intro && <p>{intro}</p>}
        {actions.length > 0 && (
          <div className="mk-ctas">
            {actions.map((a, i) => {
              const primary = a.primary ?? i === 0;
              return primary ? (
                <StartPill key={a.href + a.label} {...a} />
              ) : (
                <Link key={a.href + a.label} href={a.href} className="mk-btn mk-btn-secondary">
                  <span>{a.label}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

interface SectionProps {
  id?: string;
  title?: string;
  subtitle?: string;
  children: ReactNode;
}

export function Section({ id, title, subtitle, children }: SectionProps) {
  return (
    <section id={id} className="mk-section">
      {title && (
        <div className="mk-section-head">
          <h2 className="mk-t">{title}{subtitle && <span>{subtitle}</span>}</h2>
        </div>
      )}
      {children}
    </section>
  );
}

interface CardGridProps {
  items: readonly { title: string; desc: string }[];
}

const SIX = [
  { n: "Speed", w: 82 },
  { n: "Protection", w: 94 },
  { n: "Anti-tamper", w: 68 },
  { n: "VM strength", w: 88 },
  { n: "Tooling resistance", w: 74 },
  { n: "Size", w: 61 },
] as const;

const SCORES = [8.7, 8.1, 8.4, 8.5, 8.7, 8.5] as const;
const RUNS = [
  { v: "Luraph v15.0", s: "50.9" },
  { v: "Luraph v15.1", s: "50.0" },
  { v: "Luraph v15.2", s: "49.7" },
] as const;

function StepVisual({ index }: { index: number }) {
  if (index === 0) {
    return (
      <div className="sv sv-corpus" aria-hidden="true">
        {Array.from({ length: 40 }, (_, i) => <i key={i} style={{ "--d": `${(i * 37) % 40}` } as React.CSSProperties} />)}
      </div>
    );
  }
  if (index === 1) {
    return (
      <div className="sv sv-six" aria-hidden="true">
        {SIX.map((r) => (
          <div key={r.n}><span>{r.n}</span><b><i style={{ "--w": `${r.w}%` } as React.CSSProperties} /></b></div>
        ))}
      </div>
    );
  }
  if (index === 2) {
    return (
      <div className="sv sv-sum" aria-hidden="true">
        <div className="sv-sum-bar">
          {SCORES.map((v, i) => (
            <i key={i} style={{ "--w": v, "--k": i } as React.CSSProperties}><b>{v}</b></i>
          ))}
        </div>
        <div className="sv-sum-total"><span>Overall</span><strong>50.9</strong></div>
      </div>
    );
  }
  return (
    <div className="sv sv-runs" aria-hidden="true">
      {RUNS.map((r, i) => (
        <div key={r.v} style={{ "--k": i } as React.CSSProperties}>
          <span>{r.v}</span>
          <em>default settings</em>
          <b>{r.s}</b>
          <u>✓</u>
        </div>
      ))}
    </div>
  );
}

export function Steps({ items }: CardGridProps) {
  const root = useRef<HTMLOListElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".mk-bento-card", root.current).forEach((card) => {
          gsap.from(card, { opacity: 0, y: 28, duration: 0.8, ease: "expo.out", scrollTrigger: { trigger: card, start: "top 88%", once: true } });
        });
      });
    },
    { scope: root },
  );
  return (
    <ol className="mk-bento" ref={root}>
      {items.map((s, i) => (
        <li key={s.title} className={`mk-bento-card is-${i}`}>
          <StepVisual index={i} />
          <h3>{s.title}</h3>
          <p>{s.desc}</p>
        </li>
      ))}
    </ol>
  );
}

interface CtaBannerProps {
  title: string;
  subtitle: string;
  href: string;
  label: string;
}

export function CtaBanner({ title, subtitle, href, label }: CtaBannerProps) {
  return (
    <section className="final-cta" aria-labelledby="final-cta-title">
      <BarField variant={2} slope={90} blur={3} style={{ zIndex: 0, height: "clamp(280px, 42vw, 600px)" }} />
      <div className="final-cta-card">
        <h2 id="final-cta-title">{title}</h2>
        <p>{subtitle}</p>
        <div className="final-cta-actions">
          <StartPill href={href} label={label} />
        </div>
      </div>
    </section>
  );
}
