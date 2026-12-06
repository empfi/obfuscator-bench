"use client";

import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

const PAD = 40;
const BULGE = 14;
const REACH = 130;
const SIGMA = 120;

interface Outline {
  x: number[];
  y: number[];
  nx: number[];
  ny: number[];
}

function buildOutline(w: number, h: number, r: number): Outline {
  const o: Outline = { x: [], y: [], nx: [], ny: [] };
  const add = (x: number, y: number, nx: number, ny: number) => {
    o.x.push(x);
    o.y.push(y);
    o.nx.push(nx);
    o.ny.push(ny);
  };
  const line = (x0: number, y0: number, x1: number, y1: number, nx: number, ny: number) => {
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10));
    for (let i = 0; i < n; i++) add(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, nx, ny);
  };
  const arc = (cx: number, cy: number, from: number) => {
    for (let i = 0; i < 8; i++) {
      const a = from + (i * Math.PI) / 16;
      add(cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a));
    }
  };
  line(r, 0, w - r, 0, 0, -1);
  arc(w - r, r, -Math.PI / 2);
  line(w, r, w, h - r, 1, 0);
  arc(w - r, h - r, 0);
  line(w - r, h, r, h, 0, 1);
  arc(r, h - r, Math.PI / 2);
  line(0, h - r, 0, r, -1, 0);
  arc(r, r, Math.PI);
  return o;
}

type Box = { left: number; top: number; right: number; bottom: number };

function shape(o: Outline, px: number, py: number, amp: number, ox: number, oy: number, others: Box[]) {
  const pts: string[] = [];
  for (let i = 0; i < o.x.length; i++) {
    const d = Math.hypot(o.x[i] - px, o.y[i] - py);
    let room = Infinity;
    for (const b of others) {
      const gx = Math.max(b.left - (ox + o.x[i]), 0, ox + o.x[i] - b.right);
      const gy = Math.max(b.top - (oy + o.y[i]), 0, oy + o.y[i] - b.bottom);
      room = Math.min(room, Math.hypot(gx, gy));
    }
    const k = Math.min(amp * Math.exp(-((d / SIGMA) ** 2)), Math.max(0, (room - 9) / 2));
    pts.push(`${(o.x[i] + o.nx[i] * k + PAD).toFixed(1)}px ${(o.y[i] + o.ny[i] * k + PAD).toFixed(1)}px`);
  }
  return `polygon(${pts.join(",")})`;
}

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

        if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

        const grid = root.current!;
        const target = { x: 0, y: 0 };
        const pos = { x: 0, y: 0 };
        let lit = false;
        let strength = 0;
        const outlines = new Map<string, Outline>();

        const paint = () => {
          const boxes = items.map((c) => c.getBoundingClientRect());
          pos.x += (target.x - pos.x) * 0.14;
          pos.y += (target.y - pos.y) * 0.14;
          strength += ((lit ? 1 : 0) - strength) * 0.1;
          items.forEach((card, ci) => {
            const r = boxes[ci];
            const w = card.offsetWidth;
            const h = card.offsetHeight;
            const key = `${w}x${h}`;
            let o = outlines.get(key);
            if (!o) outlines.set(key, (o = buildOutline(w, h, 18)));
            const px = pos.x - r.left;
            const py = pos.y - r.top;
            const edge = Math.max(Math.abs(px - w / 2) - w / 2, Math.abs(py - h / 2) - h / 2);
            card.style.setProperty("--mx", `${px}px`);
            card.style.setProperty("--my", `${py}px`);
            const amp = BULGE * strength * Math.max(0, 1 - Math.abs(edge) / REACH);
            card.style.setProperty("--shape", amp < 0.05 ? "" : shape(o, px, py, amp, r.left, r.top, boxes.filter((_, j) => j !== ci)));
            if (amp < 0.05) card.style.removeProperty("--shape");
          });
          if (!lit && strength < 0.003) {
            for (const card of items) card.style.removeProperty("--shape");
            gsap.ticker.remove(paint);
          }
        };
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          target.x = e.clientX;
          target.y = e.clientY;
          if (!lit) {
            lit = true;
            if (strength < 0.003) {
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
          for (const card of items) card.style.removeProperty("--shape");
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return <ul className="cat-grid" ref={root}>{children}</ul>;
}
