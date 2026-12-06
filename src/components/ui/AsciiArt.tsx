"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const CELL_W = 9;
const CELL_H = 13;
const LEVELS: readonly { min: number; ch: string; alpha: number; white: number }[] = [
  { min: 0.34, ch: "·", alpha: 0.3, white: 0 },
  { min: 0.4, ch: "-", alpha: 0.45, white: 0 },
  { min: 0.46, ch: "+", alpha: 0.6, white: 0.05 },
  { min: 0.52, ch: "o", alpha: 0.75, white: 0.1 },
  { min: 0.58, ch: "x", alpha: 0.9, white: 0.2 },
  { min: 0.66, ch: "X", alpha: 1, white: 0.35 },
];

function palette(hex: string): string[] {
  const n = parseInt(hex.replace("#", ""), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return LEVELS.map((l) => {
    const mix = (c: number) => Math.round(c + (255 - c) * l.white);
    return `rgba(${mix(r)},${mix(g)},${mix(b)},${l.alpha})`;
  });
}

function hashSeed(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

function makeNoise(seed: number) {
  const hash = (x: number, y: number) => {
    let h = (x * 374761393 + y * 668265263 + seed) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const value = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = smooth(x - xi), yf = smooth(y - yi);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
  };
  return (x: number, y: number) => {
    let sum = 0, amp = 0.55, freq = 1;
    for (let o = 0; o < 4; o++) {
      sum += value(x * freq, y * freq) * amp;
      amp *= 0.5;
      freq *= 2.05;
    }
    return sum / 0.9;
  };
}

export function AsciiArt({ art: seedText, color = "#a5a9b2" }: { art: string; color?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current, cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;

    const fills = palette(color);
    const seed = hashSeed(seedText);
    const noise = makeNoise(seed);
    const ox = (seed % 97) / 7, oy = (seed % 53) / 5;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0, rows = 0, visible = true, time = 0, last = 0;

    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.max(1, Math.round(width * dpr));
      cv.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `${CELL_H - 1}px "Cascadia Mono", Consolas, Menlo, "DejaVu Sans Mono", monospace`;
      ctx.textBaseline = "top";
      cols = Math.ceil(width / CELL_W);
      rows = Math.ceil(height / CELL_H);
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, cols * CELL_W, rows * CELL_H);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = c / cols, ny = r / rows;
          const bias = 0.1 + 1.1 * nx ** 1.8;
          const v = noise(ox + c * 0.045 + time * 0.12, oy + r * 0.07 + Math.sin(time * 0.2 + nx * 3) * 0.15) * bias * (1 - 0.35 * Math.abs(ny - 0.5));
          let li = -1;
          for (let i = 0; i < LEVELS.length; i++) if (v >= LEVELS[i].min) li = i;
          if (li < 0) continue;
          ctx.fillStyle = fills[li];
          ctx.fillText(LEVELS[li].ch, c * CELL_W, r * CELL_H);
        }
      }
    };

    const tick = (t: number) => {
      if (!visible || t - last < 0.05) return; // about 20 fps
      last = t;
      time = t;
      draw();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    if (!still) gsap.ticker.add(tick);
    return () => {
      ro.disconnect();
      io.disconnect();
      gsap.ticker.remove(tick);
    };
  }, [seedText, color]);

  return (
    <div className="asc" ref={wrap} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
