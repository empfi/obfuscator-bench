"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

const CELL_W = 9;
const CELL_H = 13;
const LEVELS: readonly { min: number; ch: string; alpha: number; white: number }[] = [
  { min: 0.3, ch: "·", alpha: 0.25, white: 0 },
  { min: 0.36, ch: ":", alpha: 0.4, white: 0 },
  { min: 0.42, ch: "-", alpha: 0.5, white: 0.04 },
  { min: 0.48, ch: "=", alpha: 0.62, white: 0.08 },
  { min: 0.54, ch: "+", alpha: 0.74, white: 0.14 },
  { min: 0.6, ch: "*", alpha: 0.85, white: 0.22 },
  { min: 0.66, ch: "#", alpha: 0.95, white: 0.32 },
  { min: 0.74, ch: "%", alpha: 1, white: 0.45 },
  { min: 0.84, ch: "@", alpha: 1, white: 0.7 },
];
const GLYPHS = "01{}[]<>/\|$&?=+*#";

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

    const pointer = { x: -99, y: -99, tx: -99, ty: -99, on: 0 };
    const scrap = (c: number, r: number, t: number) => {
      const h = Math.imul((c * 73856093) ^ (r * 19349663) ^ Math.floor(t * 14), 2654435761) >>> 0;
      return h / 4294967296;
    };

    const draw = () => {
      ctx.clearRect(0, 0, cols * CELL_W, rows * CELL_H);
      const phase = ((time * 0.07) % 1.5) - 0.25;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const nx = c / cols, ny = r / rows;
          const bias = 0.1 + 1.1 * nx ** 1.8;
          const wx = Math.sin(r * 0.11 + time * 0.35) * 0.9;
          const wy = Math.cos(c * 0.07 - time * 0.25) * 0.6;
          const n = noise(ox + (c + wx) * 0.045 + time * 0.1, oy + (r + wy) * 0.07);
          const ridge = 1 - Math.abs(2 * n - 1);
          let v = (n * 0.62 + ridge * 0.38) * bias * (1 - 0.3 * Math.abs(ny - 0.5));
          v += 0.22 * Math.exp(-(((nx - phase) / 0.05) ** 2));
          let scramble = 0;
          if (pointer.on > 0.01) {
            const d = Math.hypot((c - pointer.x) * 0.72, r - pointer.y);
            v += pointer.on * (0.32 * Math.exp(-((d / 8) ** 2)) + 0.1 * Math.sin(d * 0.85 - time * 5) * Math.exp(-d / 14));
            scramble = pointer.on * Math.exp(-((d / 5.5) ** 2));
          }
          let li = -1;
          for (let i = 0; i < LEVELS.length; i++) if (v >= LEVELS[i].min) li = i;
          if (li < 0) continue;
          let ch = LEVELS[li].ch;
          let fill = fills[li];
          if (scramble > 0.2 && scrap(c, r, time) < scramble) {
            ch = GLYPHS[Math.floor(scrap(r, c, time * 1.7) * GLYPHS.length)];
            fill = fills[Math.min(LEVELS.length - 1, li + 2)];
          }
          ctx.fillStyle = fill;
          ctx.fillText(ch, c * CELL_W, r * CELL_H);
        }
      }
    };

    const tick = (t: number) => {
      if (!visible || t - last < 0.05) return; // about 20 fps
      last = t;
      time = t;
      pointer.x += (pointer.tx - pointer.x) * 0.25;
      pointer.y += (pointer.ty - pointer.y) * 0.25;
      draw();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);
    const host = el.parentElement;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      pointer.tx = (e.clientX - b.left) / CELL_W;
      pointer.ty = (e.clientY - b.top) / CELL_H;
      if (pointer.on < 0.01) {
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
      gsap.to(pointer, { on: 1, duration: 0.5, overwrite: true });
    };
    const leave = () => {
      gsap.to(pointer, { on: 0, duration: 0.8, overwrite: true });
    };
    if (!still) {
      host?.addEventListener("pointermove", move);
      host?.addEventListener("pointerleave", leave);
      gsap.ticker.add(tick);
    }
    return () => {
      ro.disconnect();
      io.disconnect();
      host?.removeEventListener("pointermove", move);
      host?.removeEventListener("pointerleave", leave);
      gsap.killTweensOf(pointer);
      gsap.ticker.remove(tick);
    };
  }, [seedText, color]);

  return (
    <div className="asc" ref={wrap} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}
