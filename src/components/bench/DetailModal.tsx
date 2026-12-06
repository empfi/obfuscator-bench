"use client";

import { FamilyLogo } from "@/components/bench/FamilyLogo";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowSquareOut, X } from "@/components/icons";
import { EntryBreakdown } from "@/components/bench/EntryBreakdown";
import { buildDetails, colorFor, logoFor, type BenchmarkEntry } from "@/data/benchmarks";

interface DetailModalProps {
  entry: BenchmarkEntry;
  onClose: () => void;
}

const isExternal = (url: string) => /^https?:\/\//.test(url);

export function DetailModal({ entry, onClose }: DetailModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);
  const navigating = useRef(false);
  const lockRef = useRef<{ html: string; body: string } | null>(null);
  const [closing, setClosing] = useState(false);
  const details = useMemo(() => buildDetails(entry), [entry]);

  const requestClose = useCallback(() => {
    if (timer.current) return;
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    timer.current = window.setTimeout(onClose, quick ? 0 : 260);
  }, [onClose]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const lock = { html: html.style.overflow, body: document.body.style.overflow };
    lockRef.current = lock;
    html.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    const modal = closeRef.current?.closest(".bm-modal");
    const stop = (ev: Event) => {
      if (!modal?.contains(ev.target as Node)) ev.preventDefault();
    };
    document.addEventListener("wheel", stop, { passive: false });
    document.addEventListener("touchmove", stop, { passive: false });
    closeRef.current?.focus();

    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") requestClose();
      if (ev.key !== "Tab") return;
      const nodes = [...(modal?.querySelectorAll<HTMLElement>("a[href], button") ?? [])];
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (ev.shiftKey && document.activeElement === first) {
        ev.preventDefault();
        last.focus();
      } else if (!ev.shiftKey && document.activeElement === last) {
        ev.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("wheel", stop);
      document.removeEventListener("touchmove", stop);
      html.style.overflow = lock.html;
      document.body.style.overflow = lock.body;
      if (navigating.current) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      } else if (previous?.isConnected) {
        previous.focus();
      }
    };
  }, [requestClose]);

  const prepareNav = () => {
    navigating.current = true;
    if (lockRef.current) {
      document.documentElement.style.overflow = lockRef.current.html;
      document.body.style.overflow = lockRef.current.body;
    }
  };

  const logo = logoFor(entry);

  return (
    <div className={`bm-scrim${closing ? " is-closing" : ""}`} onMouseDown={(ev) => { if (ev.target === ev.currentTarget) requestClose(); }}>
      <div className="bm-modal" role="dialog" aria-modal="true" aria-labelledby="bm-modal-title" style={{ "--c": colorFor(entry) } as React.CSSProperties}>
        <button ref={closeRef} type="button" className="bm-close" aria-label="Close" onClick={requestClose}>
          <X size={16} aria-hidden="true" />
        </button>
        <div className="bm-mhead">
          <FamilyLogo className="bm-mlogo" src={logo} size={56} name={entry.name} color={colorFor(entry)} />
          <div className="bm-mtitle">
            <h3 id="bm-modal-title">
              {entry.name}
              {entry.version && <span style={{ color: "rgba(255,255,255,.45)", fontWeight: 500 }}> {entry.version}</span>}
            </h3>
          </div>
          <div className="bm-mscore"><b>{entry.score}</b><small>Overall score</small></div>
        </div>

        {details ? <EntryBreakdown entry={entry} details={details} /> : <p className="bm-note">No detailed results published for this version yet.</p>}

        <div className="bm-mfoot">
          <span>{details && <>Strongest at <b>{details.strongest.title}</b>, weakest at <b>{details.weakest.title}</b>.</>}</span>
          <span style={{ display: "flex", flexWrap: "wrap", gap: ".75rem" }}>
            <Link className="mk-btn mk-btn-secondary" href={`/${entry.category}/${entry.id}`} onClick={prepareNav}>Full breakdown</Link>
            {entry.report && <Link className="mk-btn mk-btn-secondary" href={`/${entry.category}/${entry.id}/report`} onClick={prepareNav}>Report</Link>}
            {entry.url && (
              <a
                className="mk-btn mk-btn-primary"
                href={entry.url}
                {...(isExternal(entry.url) ? { target: "_blank", rel: "sponsored noopener noreferrer" } : {})}
              >
                <span>Visit {entry.name}</span>
                <ArrowSquareOut size={16} aria-hidden="true" />
                {entry.referral && <span className="bm-ref">Referral</span>}
              </a>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
