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
        let strength = 0;

        const paint = () => {
          pos.x += (target.x - pos.x) * 0.1;
          pos.y += (target.y - pos.y) * 0.1;
          strength += ((lit ? 1 : 0) - strength) * 0.08;
          for (const card of items) {
            const r = card.getBoundingClientRect();
            const w = card.offsetWidth;
            const h = card.offsetHeight;
            const cx = r.left + r.width / 2;
            const cy = r.top + r.height / 2;
            const dx = (pos.x - cx) / w;
            const dy = (pos.y - cy) / h;
            const near = Math.max(0, 1 - Math.hypot(dx, dy) / 1.6) * strength;
            card.style.setProperty("--mx", `${pos.x - r.left}px`);
            card.style.setProperty("--my", `${pos.y - r.top}px`);
            gsap.set(card, {
              transformPerspective: 900,
              rotationY: gsap.utils.clamp(-1, 1, dx) * 9 * near,
              rotationX: gsap.utils.clamp(-1, 1, dy) * -9 * near,
              skewX: gsap.utils.clamp(-1, 1, dx) * -1.6 * near,
              scale: 1 + 0.025 * near,
              z: 18 * near,
            });
          }
          if (!lit && strength < 0.002) gsap.ticker.remove(paint);
        };
        const move = (e: PointerEvent) => {
          target.x = e.clientX;
          target.y = e.clientY;
          if (!lit) {
            lit = true;
            if (strength < 0.002) {
              pos.x = target.x;
              pos.y = target.y;
            }
            grid.classList.add("is-lit");
            gsap.ticker.add(paint);
          }
        };
        const leave = () => {
          lit = false;
          grid.classList.remove("is-lit");
        };
        grid.addEventListener("pointermove", move);
        grid.addEventListener("pointerleave", leave);
        return () => {
          grid.removeEventListener("pointermove", move);
          grid.removeEventListener("pointerleave", leave);
          gsap.ticker.remove(paint);
          grid.classList.remove("is-lit");
          gsap.set(items, { clearProps: "transform" });
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return <ul className="cat-grid" ref={root}>{children}</ul>;
}
