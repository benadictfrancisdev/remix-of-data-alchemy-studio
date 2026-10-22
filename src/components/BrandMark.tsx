import { useId } from "react";

/** SpaceForge "S" monogram: an engineered, chamfered circuit-path S with terminal nodes. */
export default function BrandMark({ size = 32, className, animated = false }: { size?: number; className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={`${animated ? "sf-mark-anim " : ""}${className ?? ""}`} role="img" aria-label="SpaceForge">
      <defs>
        <linearGradient id={`sf-g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="hsl(var(--foreground))" />
          <stop offset="55%" stopColor="var(--sf-silver-blue)" />
          <stop offset="100%" stopColor="hsl(var(--muted-foreground))" />
        </linearGradient>
      </defs>
      <rect className="sf-mark-tile" x="1" y="1" width="46" height="46" rx="8" fill="hsl(var(--card))" stroke="hsl(var(--border))" />
      {animated && (
        <path d="M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14" fill="none" stroke="var(--sf-silver-blue)" strokeOpacity="0.18" strokeWidth="4.5" />
      )}
      <path
        className="sf-mark-path"
        pathLength={1}
        d="M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14"
        fill="none"
        stroke={`url(#sf-g-${id})`}
        strokeWidth="4.5"
        strokeLinejoin="miter"
      />
      <rect className="sf-mark-node-a" x="33" y="10.5" width="5" height="5" fill="hsl(var(--foreground))" />
      <rect className="sf-mark-node-b" x="10" y="36.5" width="5" height="5" fill="var(--sf-silver-blue)" />
      {animated && <path className="sf-mark-flow" pathLength={1} d="M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14" fill="none" stroke="hsl(var(--foreground))" strokeWidth="4.5" strokeLinejoin="miter" />}
    </svg>
  );
}
