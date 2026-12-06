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

        const cleanups = items.map((card) => {
          const setX = gsap.quickSetter(card, "--mx", "px");
          const setY = gsap.quickSetter(card, "--my", "px");
          const move = (e: PointerEvent) => {
            const r = card.getBoundingClientRect();
            setX(e.clientX - r.left);
            setY(e.clientY - r.top);
          };
          card.addEventListener("pointermove", move);
          return () => card.removeEventListener("pointermove", move);
        });
        return () => cleanups.forEach((c) => c());
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return <ul className="cat-grid" ref={root}>{children}</ul>;
}
