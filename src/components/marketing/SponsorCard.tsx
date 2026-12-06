import { ArrowRight } from "@/components/icons";
import { LUAPROTECT_AD } from "@/data/sponsors";

export function SponsorCard() {
  const ad = LUAPROTECT_AD;
  return (
    <aside className="mk-section ad-wrap" aria-label="Sponsored">
      <a className="ad" href={ad.href} target="_blank" rel="sponsored noopener noreferrer">
        <span className="ad-tag">Ad</span>
        <img className="ad-logo" src={ad.logo} alt={`${ad.name} logo`} width="72" height="72" loading="lazy" decoding="async" />
        <span className="ad-body">
          <span className="ad-title">{ad.headline}</span>
          <span className="ad-text">{ad.text}</span>
        </span>
        <span className="ad-cta">
          {ad.cta}
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </a>
    </aside>
  );
}
