# Obfuscator Bench: open obfuscator benchmarks for Roblox, Luau and Lua

[**obfuscator.tech**](https://obfuscator.tech) ranks code obfuscators by how well they protect a script. An AI judge reads each tool's protected output, quotes the lines behind every finding and scores it the same way, so you can compare **Luraph, Centurion, Moonveil, Prometheus, IronBrew, wYnFuscate, LPS** and more side by side, free and paid.

**Live rankings:** [Roblox obfuscator benchmark](https://obfuscator.tech/roblox) · [Luau](https://obfuscator.tech/luau) (coming soon) · [Lua](https://obfuscator.tech/lua) (coming soon)

## What it does

- **Ranks obfuscators by overall score.** Each version of each tool gets one score, so you can see at a glance which Roblox obfuscator is the strongest, and how a new release compares with the last one.
- **Compares free, paid and open source tools.** Filter the ranking by price, switch between a bar chart and a leaderboard, and open any result for its full breakdown.
- **Scores six categories.** Speed, protection, anti-tamper, VM strength, tooling resistance, and output size are scored on their own and summed, so a tool cannot hide a weak category behind a strong one.
- **Gives every result its own page.** Each obfuscator version has a shareable page with its score, rank, summary and structured data.
- **Stays current.** Results load from a single data file per benchmark, so a new run updates the site within about a minute, with no redeploy.

## Which obfuscators are covered

Roblox Luau obfuscators including Luraph, Centurion, Moonveil, Prometheus, IronBrew, IronBrew 3, LuaObfuscator, wYnFuscate and LPS, across multiple versions. Luau and standard Lua benchmarks are coming next.

## How the scoring works

1. **Judged blind.** Claude reads three protected builds of each obfuscator without the original script and has to work out how they are protected.
2. **Quotes or it does not count.** Every finding points at a line in the file, and a checker rejects any quote that is not really there.
3. **Six axes.** Speed, protection, anti-tamper, VM strength, tooling resistance and variety, each out of 10 and weighted into one score.
4. **All of it is public.** Every sample, quote and note is on the obfuscator's report page.

## Built for people and for search

- Clean, fast pages with a ranking, per-tool breakdowns and an FAQ.
- Structured data (Dataset, ItemList, Review, FAQ, Breadcrumb), a sitemap and `llms.txt` / `llms-full.txt` so search engines and AI assistants can read the results.
- Link previews for Discord and other apps, including a ranking chart image for each benchmark page.

## Tech

Next.js (App Router) with React and GSAP, deployed on Cloudflare Workers. Results and logos are served from Cloudflare R2.

## Run it locally

```bash
npm install
npm run dev
```

## License

This is a **source-available** project, not open source. You may read the code and run it locally for evaluation. You may not copy, modify, host or redistribute it. See [LICENSE](./LICENSE). For permission to use any part of it, email [contact@obfuscator.tech](mailto:contact@obfuscator.tech).

## Contact

[contact@obfuscator.tech](mailto:contact@obfuscator.tech) · [obfuscator.tech](https://obfuscator.tech)

Not endorsed by Roblox Corporation or any obfuscator listed. Some links to paid tools are referral links. See the [advertising and affiliate disclosure](https://obfuscator.tech/disclosure).
