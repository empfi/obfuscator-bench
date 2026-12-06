"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export function CategoryGrid({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const items = gsap.utils.toArray<HTMLElement>(".cat-card", root.current);
        gsap.from(items, {
          opacity: 0,
          y: 36,
          scale: 0.96,
          duration: 0.9,
          ease: "expo.out",
          stagger: 0.12,
          clearProps: "opacity,transform",
          scrollTrigger: { trigger: root.current, start: "top 85%", once: true },
        });

        const grid = root.current!;
        const target = { x: 0, y: 0 };
        const pos = { x: 0, y: 0 };
        let lit = false;

        const paint = () => {
          pos.x += (target.x - pos.x) * 0.12;
          pos.y += (target.y - pos.y) * 0.12;
          for (const card of items) {
            const r = card.getBoundingClientRect();
            card.style.setProperty("--mx", `${pos.x - r.left}px`);
            card.style.setProperty("--my", `${pos.y - r.top}px`);
          }
        };
        const enter = (e: PointerEvent) => {
          target.x = e.clientX;
          target.y = e.clientY;
          if (!lit) {
            pos.x = target.x;
            pos.y = target.y;
            lit = true;
            grid.classList.add("is-lit");
            gsap.ticker.add(paint);
          }
        };
        const leave = () => {
          lit = false;
          grid.classList.remove("is-lit");
          gsap.delayedCall(0.6, () => !lit && gsap.ticker.remove(paint));
        };
        grid.addEventListener("pointermove", enter);
        grid.addEventListener("pointerleave", leave);
        return () => {
          grid.removeEventListener("pointermove", enter);
          grid.removeEventListener("pointerleave", leave);
          gsap.ticker.remove(paint);
          grid.classList.remove("is-lit");
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return <ul className="cat-grid" ref={root}>{children}</ul>;
}
