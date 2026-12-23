// Run against a local production build or a deployed site.
import assert from "node:assert/strict";

const base = process.argv[2] ?? "http://localhost:3000";
async function get(path) {
  const response = await fetch(new URL(path, base));
  assert.equal(response.status, 200, path);
  return response.text();
}

const sitemap = await get("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const paths = urls.map(url => new URL(url).pathname);
assert.equal(new Set(paths).size, paths.length);
for (const path of ["/", "/roblox", "/roblox/free", "/roblox/luraph", "/roblox/centurion", "/roblox/prometheus", "/methodology",
  "/compare/luraph-vs-centurion", "/compare/centurion-vs-moonveil", "/compare/luraph-vs-moonveil"]) {
  assert(paths.includes(path), path);
}
for (const path of ["/lua", "/luau"]) {
  const html = await get(path);
  const empty = html.includes("Not tested yet");
  assert.equal(paths.includes(path), !empty);
  assert.equal(html.includes('name="robots" content="noindex'), empty);
}
for (let i = 0; i < urls.length; i += 4) {
  await Promise.all(urls.slice(i, i + 4).map(async url => {
    const html = await get(new URL(url).pathname);
    assert(html.includes(`rel="canonical" href="${url}"`), url);
    assert(!html.includes('name="robots" content="noindex'), url);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, url);
  }));
}
assert.match(await get("/updates.xml"), /<item>/);
assert.match(await get("/badges/luraph"), /<svg[\s\S]*Luraph/);
console.log(`Verified ${paths.length} sitemap URLs, category indexing, feed and badge.`);
