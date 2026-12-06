import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Old URLs from before the site split into per-category pages.
  async redirects() {
    return [
      { source: "/benchmarks", destination: "/roblox", permanent: true },
      { source: "/obfuscators/:slug", destination: "/roblox/:slug", permanent: true },
    ];
  },
};

export default nextConfig;
