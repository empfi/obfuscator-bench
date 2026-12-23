import { getBench } from "@/data/bench-source";
import { entryHref, entryLabel } from "@/data/benchmarks";
import { SITE } from "@/lib/site";

const xml = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export async function GET() {
  const { entries, updated } = await getBench();
  const items = entries.map(e => {
    const link = xml(SITE.url + entryHref(e));
    return `<item>
      <title>${xml(entryLabel(e))} — ${e.score}/100 (${e.category})</title>
      <link>${link}</link><guid>${link}</guid>
      <description>${xml(entryLabel(e))} scored ${e.score}/100 in the ${e.category} benchmark. See the category scores and supporting evidence.</description>
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel>
      <title>Obfuscator Bench updates</title><link>${xml(SITE.url)}</link>
      <description>Newly tested obfuscator versions and benchmark scores</description>
      <lastBuildDate>${new Date(updated).toUTCString()}</lastBuildDate>
      ${items.join("\n")}
    </channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
