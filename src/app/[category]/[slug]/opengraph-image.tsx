import { ImageResponse } from "next/og";
import { guides } from "@/data/guides";
import { getBench } from "@/data/bench-source";
import { colorFor, entriesFor, findEntry } from "@/data/benchmarks";
import { findCategory } from "@/data/categories";
import { OG_SIZE, OG_TYPE, OgFrame, ogFonts } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} result`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const revalidate = 60;

export default async function EntryImage({ params }: { params: Promise<{ category: string; slug: string }> }) {
  const p = await params;
  const { entries } = await getBench();
  const entry = findEntry(entries, p.category, p.slug) ?? guides(entries).find(g => g.path === `/${p.category}/${p.slug}`)?.rows[0];
  const cat = findCategory(p.category);
  const siblings = cat ? entriesFor(entries, cat.id) : [];
  const rank = entry ? siblings.indexOf(entry) + 1 : 0;
  const color = entry ? colorFor(entry) : "#cdcdcd";

  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", gap: 40 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 640 }}>
            <div style={{ display: "flex", fontSize: 96, fontWeight: 800, lineHeight: 1, letterSpacing: -4 }}>{entry?.name ?? SITE.name}</div>
            <div style={{ display: "flex", fontSize: 40, fontWeight: 500, color: "#929292" }}>{[entry?.version, entry?.kind, cat?.name].filter(Boolean).join(" / ")}</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, width: 400, height: 400, borderRadius: 40, background: "#111111", border: "1px solid rgba(255,255,255,0.09)" }}>
            <div style={{ display: "flex", fontSize: 150, fontWeight: 800, lineHeight: 1, letterSpacing: -6, color }}>{entry?.score}</div>
            <div style={{ display: "flex", fontSize: 26, fontWeight: 500, color: "#929292" }}>Overall score</div>
            <div style={{ display: "flex", marginTop: 16, fontSize: 28, fontWeight: 700, color: "#e8e8e8" }}>{rank ? `Rank #${rank} of ${siblings.length}` : ""}</div>
          </div>
        </div>
      </OgFrame>
    ),
    { ...OG_SIZE, fonts: ogFonts() },
  );
}
