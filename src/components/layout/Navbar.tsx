"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, List, X } from "@/components/icons";
import { gsap } from "@/lib/gsap";
import { usePresenceTween, useBodyScrollLock } from "@/lib/motion";
import { PlatformLogo, PLATFORM_COLORS } from "@/components/ui/PlatformLogo";
import { NAV_LINKS, SITE } from "@/lib/site";

export function Navbar() {
  const pathname = usePathname();
  const [openFor, setOpenFor] = useState<string | null>(null);
  const open = openFor === pathname;
  const setOpen = (next: boolean | ((v: boolean) => boolean)) =>
    setOpenFor((cur) => ((typeof next === "function" ? next(cur === pathname) : next) ? pathname : null));
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  const [sheetMounted, sheetRef] = usePresenceTween(open, {
    enter: (root) =>
      gsap.timeline()
        .fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.25, ease: "power1.out" }, 0)
        .fromTo(root.querySelector(".lm-panel"), { clipPath: "inset(0 0 100% 0)", y: -12 }, { clipPath: "inset(0 0 0% 0)", y: 0, duration: 0.45, ease: "expo.out", clearProps: "clipPath,transform" }, 0)
        .fromTo(root.querySelectorAll("[data-lm-rise]"), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.28, ease: "expo.out", stagger: 0.04 }, 0.04),
    exit: (root, done) =>
      gsap.timeline({ onComplete: done })
        .to(root.querySelector(".lm-panel"), { clipPath: "inset(0 0 100% 0)", duration: 0.28, ease: "power3.in" }, 0)
        .to(root, { opacity: 0, duration: 0.28, ease: "power1.in" }, 0),
  });
  useBodyScrollLock(open);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 821px)");
    const close = (e: MediaQueryListEvent) => e.matches && setOpenFor(null);
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenFor(null);
        toggle.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="landing-navbar-wrapper" style={{ position: "fixed", top: 0, left: 0, right: 0, width: "100%", zIndex: 100, pointerEvents: "none" }}>
      <div className={`landing-navbar-bar ${scrolled ? "is-scrolled" : ""} ${open ? "is-open" : ""}`}>
        <div className="landing-navbar-inner">
          <div className="landing-navbar-left">
            <Link href="/" aria-label={`${SITE.name} home`} className="nav-brand">
              <img src="/brand/mark.svg" alt="" width="26" height="26" fetchPriority="high" decoding="async" />
              <span>{SITE.name}</span>
            </Link>
            <nav className="desktop-nav-links" aria-label="Primary">
              {NAV_LINKS.map((l) => (
                <Link key={l.href} href={l.href} className={`nav-link-item ${isActive(l.href) ? "is-active" : ""}`}>
                  <PlatformLogo id={l.id} size={18} />
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>


          <button
            type="button"
            ref={toggle}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="landing-mobile-menu"
            className="mobile-hamburger-btn"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={19} /> : <List size={19} />}
          </button>
        </div>
      </div>

      {sheetMounted && (
        <div ref={sheetRef} id="landing-mobile-menu" data-scroll-lock-allow className="landing-mobile-sheet" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="lm-panel">
          <p className="lm-kicker" data-lm-rise>Choose a benchmark</p>
          <nav className="lm-grid" aria-label="Mobile">
            {NAV_LINKS.map(({ href, label, id }) => (
              <Link
                key={href}
                href={href}
                data-lm-rise
                className={`lm-tile ${isActive(href) ? "is-active" : ""}`}
                style={{ "--c": PLATFORM_COLORS[id] } as React.CSSProperties}
              >
                <PlatformLogo id={id} size={40} />
                <span className="lm-name">{label.replace(/ benchmarks?$/i, "")}</span>
                <ArrowRight size={16} className="lm-arrow" />
              </Link>
            ))}
          </nav>
          <Link href="/" data-lm-rise className="lm-home">Home <ArrowRight size={14} /></Link>
          </div>
        </div>
      )}
    </header>
  );
}
