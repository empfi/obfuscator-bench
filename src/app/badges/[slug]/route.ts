import { getBench } from "@/data/bench-source";
import { guides } from "@/data/guides";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { entries } = await getBench();
  const best = guides(entries).find(g => g.kind === "product" && g.path === `/roblox/${slug}`)?.rows[0];
  if (!best) return new Response(null, { status: 404 });
  const label = best.name.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const width = 218 + best.name.length * 8;
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28" role="img">
    <title>${label} best Roblox score on Obfuscator Bench</title>
    <rect width="100%" height="28" rx="6" fill="#222"/>
    <g font-family="Verdana,sans-serif" font-size="12" fill="white">
      <text x="10" y="18">Obfuscator Bench | ${label}</text>
      <text x="${width-10}" y="18" text-anchor="end" fill="#90e4bb">${best.score}/100</text>
    </g></svg>`, { headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Content-Security-Policy": "default-src 'none'",
      "X-Robots-Tag": "noindex",
    } });
}
