# Obfuscator Bench

Open benchmarks for code obfuscators: Roblox, Luau and Lua. Built with Next.js, GSAP and no UI libraries, deployed on Cloudflare Workers.

## Develop

```bash
npm install
npm run dev
```

## Benchmark data

Each category reads one file from the CDN: `https://cdn.obfuscator.tech/<category>/bench.json`. Set `BENCH_DATA_BASE` to read from another base URL. See `public/bench.example.json` for the format.

Logos live next to it: `https://cdn.obfuscator.tech/<category>/<name lowercased, no spaces>.webp`.

## Deploy

```bash
npm run deploy
```

This builds with OpenNext and publishes the Worker defined in `wrangler.jsonc`.
