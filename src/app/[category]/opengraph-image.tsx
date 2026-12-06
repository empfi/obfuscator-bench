import { ImageResponse } from "next/og";
import { getBench } from "@/data/bench-source";
import { colorFor, entriesFor, logoFor } from "@/data/benchmarks";
import { findCategory } from "@/data/categories";
import { OG_SIZE, OG_TYPE, OgFrame, initials, ogFonts, ogLogo } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name} ranking`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default async function CategoryImage({ params }: { params: Promise<{ category: string }> }) {
  const cat = findCategory((await params).category);
  const bench = await getBench();
  const entries = cat ? entriesFor(bench.entries, cat.id).slice(0, 16) : [];
  const when = cat ? (bench.byCategory[cat.id]?.updatedLabel ?? bench.updatedLabel) : "";
  const max = Math.max(1, ...entries.map((e) => e.score));
  const urls = [...new Set(entries.map((e) => logoFor(e)))];
  const fetched = new Map(await Promise.all(urls.map(async (u) => [u, await ogLogo(u)] as const)));
  const logos = entries.map((e) => fetched.get(logoFor(e)) ?? null);

  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", width: "100%", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 32 }}>
            <div style={{ display: "flex", fontSize: 50, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05, whiteSpace: "nowrap" }}>
              {cat ? `${cat.name} obfuscator benchmarks` : SITE.name}
            </div>
            <div style={{ display: "flex", fontSize: 24, fontWeight: 500, color: "#929292", paddingBottom: 6, whiteSpace: "nowrap" }}>
              {entries.length ? `Updated ${when}` : "Coming soon"}
            </div>
          </div>
          {entries.length ? (
            <div style={{ display: "flex", flex: 1, gap: 8 }}>
              {entries.map((e, i) => (
                <div key={e.id} style={{ display: "flex", flexDirection: "column", flex: 1, alignItems: "center", gap: 12 }}>
                  <div style={{ display: "flex", flex: 1, width: "100%", alignItems: "flex-end" }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        width: "100%",
                        height: `${(e.score / max) * 100}%`,
                        paddingTop: 12,
                        borderRadius: 12,
                        background: colorFor(e),
                        fontSize: 20,
                        fontWeight: 700,
                        color: "#0e0e0e",
                      }}
                    >
                      {e.score}
                    </div>
                  </div>
                  {logos[i] ? (
                    <img src={logos[i]!} width={44} height={44} style={{ borderRadius: 22 }} alt="" />
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: 22, background: colorFor(e), color: "#0e0e0e", fontSize: 15, fontWeight: 800 }}>
                      {initials(e.name)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: 40, fontWeight: 700, color: "#929292" }}>Results coming soon</div>
          )}
        </div>
      </OgFrame>
    ),
    { ...OG_SIZE, fonts: ogFonts() },
  );
}
