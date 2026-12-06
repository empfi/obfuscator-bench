import { CATEGORIES } from "@/data/categories";

export const SITE = {
  name: "Obfuscator Bench",
  tagline: "Open obfuscator benchmarks",
  description:
    "Roblox, Luau and Lua obfuscators tested by an AI that reads the protected code and quotes what it finds. See how Luraph, Centurion, MoonVeil, Prometheus and others compare, with every finding public.",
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
