import { ImageResponse } from "next/og";
import { OG_SIZE, OG_TYPE, OgFrame, ogFonts } from "@/lib/og";
import { SITE } from "@/lib/site";

export const alt = `${SITE.name}: ${SITE.tagline}`;
export const size = OG_SIZE;
export const contentType = OG_TYPE;

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <OgFrame>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 28, width: "100%" }}>
          <div style={{ display: "flex", maxWidth: 980, fontSize: 96, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3.5 }}>Open benchmarks for code obfuscators</div>
          <div style={{ display: "flex", maxWidth: 860, fontSize: 34, fontWeight: 500, lineHeight: 1.35, color: "#929292" }}>
            Roblox, Luau and Lua obfuscators ranked on protection, speed and output size.
          </div>
        </div>
      </OgFrame>
    ),
    { ...OG_SIZE, fonts: ogFonts() },
  );
}
