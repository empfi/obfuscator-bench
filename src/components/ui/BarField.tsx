"use client";

import { useRef, type CSSProperties } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function heights(variant: number, count: number, slope: number) {
  const r = rng(11 + variant * 17);
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1);
    const trend = 0.22 + 0.5 * t ** 1.4;
    const tilt = (slope / 1000) * (t - 0.5);
    const h = trend + (r() - 0.5) * 0.34 + tilt;
    return Math.max(0.08, Math.min(1, h));
  });
}

interface BarFieldProps {
  variant?: number;
  slope?: number;
  blur?: number;
  calm?: boolean;
  style?: CSSProperties;
}

export function BarField({ variant = 0, slope = 0, blur = 0, calm = false, style }: BarFieldProps) {
  const root = useRef<HTMLDivElement>(null);
  const bars = heights(variant, 44, slope);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>(".bf-bar", root.current);
        gsap.fromTo(
          items,
          { scaleY: 0 },
          { scaleY: 1, duration: 1.4, ease: "power4.out", stagger: { each: 0.018, from: "start" }, delay: 0.1 },
        );
        if (!calm) {
          gsap.to(items, {
            scaleY: () => gsap.utils.random(0.9, 1),
            duration: () => gsap.utils.random(2.2, 4),
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
            stagger: { each: 0.07, from: "random" },
            delay: 1.8,
          });
        }
      });
    },
    { scope: root, dependencies: [calm] },
  );

  return (
    <div ref={root} className={`bf${calm ? " is-calm" : ""}`} aria-hidden="true" style={style}>
      <div className="bf-row" style={blur ? { filter: `blur(${blur}px)` } : undefined}>
        {bars.map((h, i) => (
          <span key={i} className="bf-bar" style={{ height: `${(h * 100).toFixed(1)}%`, "--i": i / (bars.length - 1) } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}
