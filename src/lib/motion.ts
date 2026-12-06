"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { gsap } from "@/lib/gsap";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

const isLite = () => typeof window !== "undefined" && window.matchMedia("(max-width: 900px), (pointer: coarse)").matches;
const EARLY = "0px 0px 15% 0px";

interface BlurOptions {
  y?: number;
  blur?: number;
  scale?: number;
  duration?: number;
  delay?: number;
  ease?: string;
  stagger?: number;
}

export function useBlurEntrance(ref: RefObject<HTMLElement | null>, o: BlurOptions = {}) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const lite = isLite();
    el.style.opacity = "0";
    let done = false;

    const play = () => {
      if (done) return;
      done = true;
      gsap.fromTo(
        el,
        { opacity: 0, y: lite ? Math.min(12, o.y ?? 24) : (o.y ?? 24), filter: `blur(${lite ? 0 : (o.blur ?? 10)}px)`, scale: o.scale ?? 0.98 },
        { opacity: 1, y: 0, filter: "blur(0px)", scale: 1, duration: lite ? 0.5 : (o.duration ?? 0.75), delay: o.delay ?? 0, ease: o.ease ?? "power3.out", clearProps: "transform,filter,opacity" },
      );
    };

    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        play();
        io.disconnect();
      }
    }, { rootMargin: EARLY });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, o.y, o.blur, o.scale, o.duration, o.delay, o.ease]);
}

export function useBlurStagger(ref: RefObject<HTMLElement | null>, selector: string, o: BlurOptions = {}) {
  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;
    const lite = isLite();
    const els = Array.from(root.querySelectorAll<HTMLElement>(selector));
    if (!els.length) return;
    els.forEach((el) => { el.style.opacity = "0"; });

    let first = true;
    const io = new IntersectionObserver((entries) => {
      const shown = entries.filter((e) => e.isIntersecting).map((e) => e.target);
      if (!shown.length) return;
      shown.forEach((el) => io.unobserve(el));
      gsap.fromTo(
        shown,
        { opacity: 0, y: lite ? 12 : (o.y ?? 20), filter: lite ? "none" : `blur(${o.blur ?? 8}px)`, scale: lite ? 1 : (o.scale ?? 0.97) },
        { opacity: 1, y: 0, filter: lite ? "none" : "blur(0px)", scale: 1, duration: lite ? 0.5 : (o.duration ?? 0.65), stagger: lite ? 0.05 : (o.stagger ?? 0.07), delay: first ? (lite ? 0 : (o.delay ?? 0.05)) : 0, ease: o.ease ?? "power3.out", clearProps: "transform,filter,opacity" },
      );
      first = false;
    }, { rootMargin: EARLY });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref, selector, o.y, o.blur, o.scale, o.duration, o.delay, o.ease, o.stagger]);
}

interface PresenceHandlers {
  enter: (el: HTMLElement) => gsap.core.Animation | void;
  exit: (el: HTMLElement, done: () => void) => gsap.core.Animation | void;
}

export function usePresenceTween(open: boolean, handlers: PresenceHandlers): [boolean, RefObject<HTMLDivElement | null>] {
  const [mounted, setMounted] = useState(open);
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(handlers);

  if (open && !mounted) setMounted(true);

  useLayoutEffect(() => {
    latest.current = handlers;
  });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!mounted || !el || prefersReducedMotion()) return;
    const tween = open ? latest.current.enter(el) : latest.current.exit(el, () => setMounted(false));
    return () => {
      tween?.kill();
    };
  }, [open, mounted]);

  const visible = open || (mounted && !prefersReducedMotion());
  return [visible, ref];
}

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const prev = { html: html.style.overflow, body: document.body.style.overflow };
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev.html;
      document.body.style.overflow = prev.body;
    };
  }, [locked]);
}
