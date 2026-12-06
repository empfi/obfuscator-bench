import { CATEGORIES } from "@/data/categories";

export const SITE = {
  name: "Obfuscator Bench",
  tagline: "Open obfuscator benchmarks",
  description:
    "Independent, reproducible obfuscator benchmarks for Roblox, Luau and Lua. Compare Luraph, Centurion, Moonveil, Prometheus and more on protection, speed and size.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://obfuscator.tech").replace(/\/$/, ""),
  locale: "en_US",
  year: 2026,
  keywords: [
    "Obfuscator benchmark",
    "Roblox obfuscator",
    "Luau obfuscator",
    "Lua obfuscator benchmark",
    "Luraph vs Centurion",
    "Roblox script protection",
    "obfuscator comparison",
  ],
} as const;

export const NAV_LINKS = CATEGORIES.map((c) => ({ id: c.id, href: `/${c.id}`, label: c.name }));
