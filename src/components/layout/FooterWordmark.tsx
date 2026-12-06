"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

const MAIN = "Obfuscator".split("");
const TECH = ".tech".split("");

export function FooterWordmark() {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = root.current!;
        const chars = gsap.utils.toArray<HTMLElement>(".ch", el);

        gsap.set(chars, { yPercent: 60, opacity: 0 });
        let played = false;
        const play = () => {
          if (played) return;
          played = true;
          gsap.to(chars, { yPercent: 0, opacity: 1, duration: 1.1, ease: "power4.out", stagger: 0.035 });
        };
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) play(); }, { threshold: 0.05 });
        io.observe(el);
        const fallback = window.setTimeout(play, 2500);

        const setters = chars.map((c) => ({
          y: gsap.quickTo(c, "yPercent", { duration: 0.5, ease: "power3.out" }),
          sx: gsap.quickTo(c, "scaleX", { duration: 0.5, ease: "power3.out" }),
          sy: gsap.quickTo(c, "scaleY", { duration: 0.5, ease: "power3.out" }),
        }));

        const move = (e: PointerEvent) => {
          chars.forEach((c, i) => {
            const r = c.getBoundingClientRect();
            const d = Math.abs(e.clientX - (r.left + r.width / 2));
            const k = Math.max(0, 1 - d / (r.width * 2.4)); // 1 under the pointer, 0 beyond ~2 letters
            setters[i].y(-14 * k);
            setters[i].sx(1 + 0.08 * k);
            setters[i].sy(1 + 0.08 * k);
          });
        };
        const leave = () => setters.forEach((q) => { q.y(0); q.sx(1); q.sy(1); });

        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          io.disconnect();
          window.clearTimeout(fallback);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  return (
    <div className="ft-mark" ref={root}>
      <div className="ft-mark-text" aria-label="Obfuscator.tech" role="img">
        <span aria-hidden="true">
          {MAIN.map((c, i) => <span key={i} className="ch">{c}</span>)}
          <span className="tech">{TECH.map((c, i) => <span key={i} className="ch">{c}</span>)}</span>
        </span>
      </div>
    </div>
  );
}
