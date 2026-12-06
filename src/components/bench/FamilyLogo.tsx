"use client";

import { useState } from "react";

interface FamilyLogoProps {
  src: string;
  className: string;
  size: number;
  name: string;
  color: string;
}

const initials = (name: string) => {
  const marks = name.match(/[A-Z0-9]/g);
  return (marks && marks.length > 1 ? marks.join("") : name.slice(0, 2)).slice(0, 3).toUpperCase();
};

export function FamilyLogo({ src, className, size, name, color }: FamilyLogoProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span className={`${className} fl-badge`} style={{ background: color, fontSize: size * 0.34 }} aria-hidden="true">
        {initials(name)}
      </span>
    );
  }
  return <img ref={(el) => { if (el && el.complete && el.naturalWidth === 0) setFailed(true); }} className={className} src={src} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
