import { useId } from "react";

/** SpaceForge "S" monogram: an engineered, chamfered circuit-path S with terminal nodes. */
export default function BrandMark({ size = 32, className, animated = false }: { size?: number; className?: string; animated?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={`${animated ? "sf-mark-anim " : ""}${className ?? ""}`} role="img" aria-label="SpaceForge">
      <defs>
        <linearGradient id={`sf-g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6EEF8" />
          <stop offset="55%" stopColor="#AECDF2" />
          <stop offset="100%" stopColor="#6F93BD" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="11" fill="#0E1116" stroke="#2A2F37" />
      {animated && (
        <path d="M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14" fill="none" stroke="#AECDF2" strokeOpacity="0.12" strokeWidth="4.5" />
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
      <rect className="sf-mark-node-a" x="33" y="10.5" width="5" height="5" fill="#E6EEF8" />
      <rect className="sf-mark-node-b" x="10" y="36.5" width="5" height="5" fill="#6F93BD" />
      {animated && <circle className="sf-mark-pulse" r="1.6" fill="#E6EEF8"><animateMotion dur="3.6s" repeatCount="indefinite" path="M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14" /></circle>}
    </svg>
  );
}
