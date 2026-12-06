import { ImageResponse } from "next/og";
import { getBench } from "@/data/bench-source";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} · ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { entries } = await getBench();
  const bars = entries.map((e) => e.score);
  const max = Math.max(...bars);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0a0a0a",
          color: "#f5f5f5",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 700 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: "#f5f5f5" }} />
          {SITE.name}
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
          <div style={{ display: "flex", maxWidth: 680, fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -3 }}>
            Obfuscators, measured.
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 260 }}>
            {bars.map((score, i) => (
              <div
                key={i}
                style={{ width: 56, height: `${(score / max) * 100}%`, borderRadius: "8px 8px 0 0", background: i === 0 ? "#8b5cf6" : "#4ade80" }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
