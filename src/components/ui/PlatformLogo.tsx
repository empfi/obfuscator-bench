import type { CategoryId } from "@/data/categories";

export const PLATFORM_COLORS: Record<CategoryId, string> = {
  roblox: "#ff4d4d",
  luau: "#4aa8ff",
  lua: "#6c7bff",
};

export function PlatformLogo({ id, size = 52 }: { id: CategoryId; size?: number }) {
  const color = PLATFORM_COLORS[id];
  const common = { width: size, height: size, viewBox: "0 0 48 48", fill: "none", "aria-hidden": true } as const;
  if (id === "roblox") {
    return (
      <svg {...common}>
        <rect x="9" y="9" width="30" height="30" rx="4" transform="rotate(14 24 24)" fill={color} />
        <rect x="19" y="19" width="10" height="10" rx="1.5" transform="rotate(14 24 24)" fill="var(--pl-cut, var(--bg-card-elevated))" />
      </svg>
    );
  }
  if (id === "lua") {
    return (
      <svg {...common}>
        <circle cx="22" cy="26" r="15" fill={color} />
        <circle cx="29" cy="19" r="7" fill="var(--pl-cut, var(--bg-card-elevated))" />
        <circle cx="38" cy="9" r="4.5" fill={color} />
      </svg>
    );
  }
  if (id === "luau") {
    return (
      <svg {...common}>
        <rect x="6" y="6" width="36" height="36" rx="10" fill={color} />
        <text x="24" y="33" textAnchor="middle" fontFamily="var(--font-jakarta), system-ui, sans-serif" fontWeight="800" fontSize="22" fill="#0e0e0e">Lu</text>
      </svg>
    );
  }
  return null;
}
