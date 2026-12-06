"use client";

import { useState } from "react";

export function FamilyLogo({ src, className, size }: { src: string; className: string; size: number }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return null;
  return <img ref={(el) => { if (el && el.complete && el.naturalWidth === 0) setFailed(true); }} className={className} src={src} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(true)} />;
}
