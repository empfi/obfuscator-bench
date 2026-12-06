"use client";

export function BackToTop() {
  return (
    <button type="button" className="footer-link footer-back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      Back to top
    </button>
  );
}
