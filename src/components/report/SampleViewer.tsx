"use client";

import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "@/components/icons";
import { Lua } from "@/lib/lua-highlight";
import { formatBytes, sampleUrl, type Evidence } from "@/data/report";

export interface ViewerTarget {
  file: string;
  evidence: Evidence[];
  index: number;
}

interface Props {
  category: string;
  id: string;
  target: ViewerTarget;
  onClose: () => void;
}

const CHUNK = 3000;

function locate(text: string, e: Evidence): [number, number] {
  const hint = e.offset ?? e.start ?? 0;
  const quote = e.quote.replace(/…$/, "");
  if (text.startsWith(quote, hint)) return [hint, hint + quote.length];
  const near = text.indexOf(quote, Math.max(0, hint - 400));
  if (near >= 0) return [near, near + quote.length];
  const any = text.indexOf(quote);
  if (any >= 0) return [any, any + quote.length];
  return [Math.min(hint, text.length), Math.min(hint, text.length)];
}

export function SampleViewer({ category, id, target, onClose }: Props) {
  const [text, setText] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [index, setIndex] = useState(target.index);
  const [pos, setPos] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(scrim.current, { opacity: 0, duration: 0.25, ease: "power2.out" });
      });
      return () => mm.revert();
    },
    { scope: scrim },
  );
  const url = sampleUrl(category, id, target.file);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(url, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then(setText)
      .catch((err) => {
        if (err?.name !== "AbortError") setError(true);
      });
    return () => ctrl.abort();
  }, [url]);

  const marks = useMemo(() => (text ? target.evidence.map((e) => locate(text, e)) : []), [text, target.evidence]);
  const mark = index >= 0 ? marks[index] : undefined;

  const jump = (i: number) => {
    setIndex(i);
    setPos(null);
  };

  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const total = text?.length ?? 0;
  const start = pos ?? (mark ? Math.max(0, Math.floor((mark[0] + mark[1]) / 2 - CHUNK / 2)) : 0);
  const end = Math.min(total, start + CHUNK);
  const slice = text ? text.slice(start, end) : "";
  const move = (delta: number) => setPos(Math.min(Math.max(0, total - CHUNK), Math.max(0, start + delta)));

  return (
    <div className="rp-scrim" ref={scrim} onMouseDown={(ev) => ev.target === ev.currentTarget && onClose()}>
      <div className="rp-viewer" role="dialog" aria-modal="true" aria-label={`Sample ${target.file}`}>
        <header className="rp-vhead">
          <div>
            <h3>{target.file}</h3>
            <p>{text ? `${formatBytes(total)} · characters ${start.toLocaleString("en-US")} to ${end.toLocaleString("en-US")} of ${total.toLocaleString("en-US")}` : error ? "Could not load the file" : "Loading"}</p>
          </div>
          <a className="rp-raw" href={url} target="_blank" rel="noopener noreferrer">Open raw</a>
          <button ref={closeRef} type="button" className="bm-close" aria-label="Close" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </button>
        </header>

        {target.evidence.length > 0 && text && (
          <nav className="rp-jumps" aria-label="Quoted lines">
            {target.evidence.map((_, i) => (
              <button key={i} type="button" className={i === index ? "is-on" : ""} onClick={() => jump(i)}>
                Quote {i + 1}
              </button>
            ))}
          </nav>
        )}

        <pre className="rp-code" tabIndex={0}>
          {error ? "The sample could not be loaded." : !text ? "" : (
            <>
              {start > 0 && <span className="rp-cut">…</span>}
              <Lua code={slice} mark={mark ? [mark[0] - start, mark[1] - start] : undefined} />
              {end < total && <span className="rp-cut">…</span>}
            </>
          )}
        </pre>

        <footer className="rp-vfoot">
          <button type="button" onClick={() => move(-CHUNK)} disabled={start === 0}>Previous</button>
          <button type="button" onClick={() => move(CHUNK)} disabled={end >= total}>Next</button>
          <span>Obfuscated output, shown as published by the tool. Do not run code you have not read.</span>
        </footer>
      </div>
    </div>
  );
}
