export type CategoryId = "roblox" | "luau" | "lua";

export interface Category {
  seoTitle: string;
  id: CategoryId;
  name: string;
  blurb: string;
  title: string;
  intro: string;
  live: boolean;
}

export const CATEGORIES: readonly Category[] = [
  {
    id: "roblox",
    name: "Roblox",
    blurb: "Luau obfuscators for Roblox scripts",
    seoTitle: "Best Roblox Obfuscators 2026: Ranking",
    title: "Roblox Luau obfuscator benchmarks",
    intro:
      "Every popular Luau obfuscator we could get our hands on, ranked by how well it protects a script. Luraph, Centurion, MoonVeil, Prometheus and the rest, free and paid.",
    live: true,
  },
  {
    id: "luau",
    name: "Luau",
    blurb: "Obfuscators for Luau, the typed Lua dialect",
    seoTitle: "Best Luau Obfuscators 2026: Ranking",
    title: "Luau obfuscator benchmarks",
    intro: "Luau obfuscators, tested the same way as the Roblox ones. Results are on the way.",
    live: false,
  },
  {
    id: "lua",
    name: "Lua",
    blurb: "Obfuscators for standard Lua 5.x",
    seoTitle: "Best Lua Obfuscators 2026: Ranking",
    title: "Lua obfuscator benchmarks",
    intro: "Plain Lua 5.1 to 5.4 obfuscators, tested the same way. Results are on the way.",
    live: false,
  },
];

export const findCategory = (id: string) => CATEGORIES.find((c) => c.id === id);

const CENTURION_CATEGORIES: readonly string[] = ["roblox", "luau", "lua"];
export const showsCenturion = (path: string) => CENTURION_CATEGORIES.includes(path.split("/")[1] ?? "");
