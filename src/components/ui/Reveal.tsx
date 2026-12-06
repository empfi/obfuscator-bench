"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

/**
 * Light scroll-in for server-rendered pages: `data-rv` fades an element in once, `data-rv-list` does the same for its direct children.
 */
export function Reveal({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>("[data-rv]", root.current).forEach((el) => {
          gsap.from(el, { opacity: 0, y: 12, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-rv-list]", root.current).forEach((list) => {
          const items = list.querySelectorAll(":scope > :not(.asc)");
          gsap.from(items, { opacity: 0, y: 10, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: list, start: "top 92%", once: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return <div ref={root} style={{ display: "contents" }}>{children}</div>;
}
