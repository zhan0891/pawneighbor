// PawNeighbor brand · Logo concept 1 "Rounded paw" (original vector mark).
const PAD = "M32 33c-7.5 0-13 6.6-13 11.5 0 3.8 3 5.5 6.4 5.5 2.6 0 4.4-1.2 6.6-1.2s4 1.2 6.6 1.2c3.4 0 6.4-1.7 6.4-5.5C45 39.6 39.5 33 32 33Z";

export function PawGlyph({ fill }: { fill: string }) {
  return (
    <g fill={fill}>
      <path d={PAD} />
      <ellipse cx="18.5" cy="29" rx="4.6" ry="5.6" transform="rotate(-18 18.5 29)" />
      <ellipse cx="26.5" cy="20.5" rx="4.6" ry="5.8" transform="rotate(-6 26.5 20.5)" />
      <ellipse cx="37.5" cy="20.5" rx="4.6" ry="5.8" transform="rotate(6 37.5 20.5)" />
      <ellipse cx="45.5" cy="29" rx="4.6" ry="5.6" transform="rotate(18 45.5 29)" />
    </g>
  );
}

export function LogoMark({ size = 40, inverted = false, className = "" }: { size?: number; inverted?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <rect width="64" height="64" rx="20" fill={inverted ? "#FFFFFF" : "#0E7C6B"} />
      <PawGlyph fill={inverted ? "#0E7C6B" : "#FFFFFF"} />
    </svg>
  );
}

export function Wordmark({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <span className={`font-heading font-extrabold tracking-[-0.02em] ${tone === "dark" ? "text-ink" : "text-white"} ${className}`}>
      paw<span className={tone === "dark" ? "text-primary" : "text-white/80"}>neighbor</span>
    </span>
  );
}

export function Logo({ size = 32, tone = "dark", className = "" }: { size?: number; tone?: "dark" | "light"; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`} role="img" aria-label="PawNeighbor">
      <LogoMark size={size} inverted={tone === "light"} />
      <Wordmark tone={tone} className={size >= 40 ? "text-[26px] leading-none" : "text-[20px] leading-none"} />
    </span>
  );
}
