// Original PawNeighbor vector marks (paw print inside a house silhouette).

export function LogoMark({ size = 40, inverted = false, className = "" }: { size?: number; inverted?: boolean; className?: string }) {
  const bg = inverted ? "#FFFFFF" : "#0F766E";
  const fg = inverted ? "#0F766E" : "#FFFFFF";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width="64" height="64" rx="16" fill={bg} />
      <path d="M32 13 12 29.5V51a2 2 0 0 0 2 2h36a2 2 0 0 0 2-2V29.5Z" fill={fg} />
      <g fill={bg}>
        <ellipse cx="32" cy="42" rx="7.5" ry="6.2" />
        <circle cx="23.5" cy="33.5" r="3.2" />
        <circle cx="29" cy="29" r="3.2" />
        <circle cx="35" cy="29" r="3.2" />
        <circle cx="40.5" cy="33.5" r="3.2" />
      </g>
      <circle cx="50" cy="14" r="5" fill="#F59E0B" />
    </svg>
  );
}

export function Wordmark({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={`font-heading font-extrabold tracking-tight ${tone === "dark" ? "text-ink" : "text-white"} ${className}`}>
      Paw<span className={tone === "dark" ? "text-primary" : "text-secondary"}>Neighbor</span>
    </span>
  );
}

export function Logo({ size = 32, tone = "dark", className = "" }: { size?: number; tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`} role="img" aria-label="PawNeighbor">
      <LogoMark size={size} inverted={tone === "light"} />
      <Wordmark tone={tone} className={size >= 40 ? "text-2xl" : "text-lg"} />
    </span>
  );
}
