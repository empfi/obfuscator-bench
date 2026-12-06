import type { ReactNode } from "react";
import { JAKARTA_500, JAKARTA_700, JAKARTA_800 } from "@/assets/jakarta";
import { SITE } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_TYPE = "image/png";

const decode = (b64: string) => {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes.buffer;
};

export function ogFonts() {
  return [
    { name: "Jakarta", data: decode(JAKARTA_500), weight: 500 as const, style: "normal" as const },
    { name: "Jakarta", data: decode(JAKARTA_700), weight: 700 as const, style: "normal" as const },
    { name: "Jakarta", data: decode(JAKARTA_800), weight: 800 as const, style: "normal" as const },
  ];
}

function Mark() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 5, width: 52, height: 52, padding: "11px 12px", borderRadius: 15, background: "#f5f5f5" }}>
      <div style={{ width: 8, height: 14, borderRadius: 3, background: "#111111" }} />
      <div style={{ width: 8, height: 22, borderRadius: 3, background: "#111111" }} />
      <div style={{ width: 8, height: 30, borderRadius: 3, background: "#111111" }} />
    </div>
  );
}

export function OgFrame({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: 64,
        background: "#0a0a0a",
        backgroundImage: "radial-gradient(circle at 100% 0%, rgba(255,255,255,0.10), rgba(255,255,255,0) 50%)",
        color: "#f5f5f5",
        fontFamily: "Jakarta",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <Mark />
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, letterSpacing: -0.5 }}>{SITE.name}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, fontWeight: 500, color: "#929292" }}>obfuscator.tech</div>
      </div>
      <div style={{ display: "flex", flex: 1, marginTop: 36 }}>{children}</div>
    </div>
  );
}

/** Fetches a PNG logo as a data URI, or null when it is missing. The OG renderer cannot draw WebP. */
export async function ogLogo(webpUrl: string): Promise<string | null> {
  try {
    const res = await fetch(webpUrl.replace(/\.webp$/, ".png"), { signal: AbortSignal.timeout(3000) });
    if (!res.ok || !(res.headers.get("content-type") ?? "").startsWith("image/")) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return `data:image/png;base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

export const initials = (name: string) => {
  const marks = name.match(/[A-Z0-9]/g);
  return (marks && marks.length > 1 ? marks.join("") : name.slice(0, 2)).slice(0, 3).toUpperCase();
};
