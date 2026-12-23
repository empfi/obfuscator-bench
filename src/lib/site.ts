import { CATEGORIES } from "@/data/categories";

export const SITE = {
  name: "Obfuscator Bench",
  tagline: "Open obfuscator benchmarks",
  description:
    "Compare Roblox obfuscators including Luraph, Centurion and MoonVeil. See measured runtime slowdown, protection scores and public reports for free and paid tools.",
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
