import { ArrowRight } from "@/components/icons";
import { LUAPROTECT_AD } from "@/data/sponsors";

export function SponsorCard() {
  const ad = LUAPROTECT_AD;
  return (
    <aside className="mk-section sp-wrap" aria-label="Partner">
      <a className="sp" href={ad.href} target="_blank" rel="sponsored noopener noreferrer">
        <span className="sp-tag">Ad</span>
        <img className="sp-logo" src={ad.logo} alt={`${ad.name} logo`} width="72" height="72" loading="lazy" decoding="async" />
        <span className="sp-body">
          <span className="sp-title">{ad.headline}</span>
          <span className="sp-text">{ad.text}</span>
        </span>
        <span className="sp-cta">
          {ad.cta}
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </a>
    </aside>
  );
}
