"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

const CREATORS = [
  { name: "empfi", src: "https://cdn.obfuscator.tech/creators/empfi.webp", href: "https://empfi.me" },
  { name: "bytepenguin", src: "https://cdn.obfuscator.tech/creators/bytepenguin.gif", href: "" },
] as const;

export function Creators() {
  const root = useRef<HTMLUListElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>(".cr-item", root.current);
        const rig = items.map((item, i) => ({
          setX: gsap.quickSetter(item, "x", "px"),
          setY: gsap.quickSetter(item, "y", "px"),
          setR: gsap.quickSetter(item.querySelector(".cr-blob"), "rotation", "deg"),
          p: [i * 2.1, i * 3.7 + 1, i * 1.3 + 2, i * 4.1 + 3],
        }));
        const ax = Math.min(80, (root.current?.clientWidth ?? 600) * 0.09);
        const tick = () => {
          const t = gsap.ticker.time;
          rig.forEach((r, i) => {
            const k = i ? 1.15 : 1;
            const x = ax * (0.65 * Math.sin(t * 0.31 * k + r.p[0]) + 0.35 * Math.sin(t * 0.77 * k + r.p[1]));
            const y = 46 * (0.6 * Math.sin(t * 0.43 * k + r.p[2]) + 0.4 * Math.sin(t * 0.91 * k + r.p[3]));
            r.setX(x);
            r.setY(y);
            r.setR(5 * Math.sin(t * 0.37 * k + r.p[1]));
          });
        };
        gsap.ticker.add(tick);
        return () => gsap.ticker.remove(tick);
      });
      mm.add(MOTION_OK, () => {
        gsap.from(".cr-item", { opacity: 0, duration: 1.2, ease: "power2.out", stagger: 0.15, scrollTrigger: { trigger: root.current, start: "top 85%", once: true } });
      });
    },
    { scope: root },
  );
  return (
    <ul className="cr" ref={root}>
      {CREATORS.map((c) => {
        const body = (
          <>
            <div className="cr-blob">
              <img className="cr-img" src={c.src} alt={`${c.name} avatar`} width="160" height="160" loading="lazy" decoding="async" />
              <span className="cr-shadow" aria-hidden="true" />
            </div>
            <span className="cr-name">{c.name}</span>
          </>
        );
        return (
          <li key={c.name} className="cr-item">
            {c.href ? <a className="cr-link" href={c.href} target="_blank" rel="noopener noreferrer" aria-label={`${c.name} (opens ${c.href})`}>{body}</a> : body}
          </li>
        );
      })}
    </ul>
  );
}
