import { useId } from "react";

/** SpaceForge "S" monogram: an engineered, chamfered circuit-path S with terminal nodes. */
export default function BrandMark({ size = 32, className }: { size?: number; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} role="img" aria-label="SpaceForge">
      <defs>
        <linearGradient id={`sf-g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E6EEF8" />
          <stop offset="55%" stopColor="#AECDF2" />
          <stop offset="100%" stopColor="#6F93BD" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="46" rx="11" fill="#0E1116" stroke="#2A2F37" />
      <path
        d="M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14"
        fill="none"
        stroke={`url(#sf-g-${id})`}
        strokeWidth="4.5"
        strokeLinejoin="miter"
        strokeLinecap="butt"
      />
      <rect x="33" y="10.5" width="5" height="5" fill="#E6EEF8" />
      <rect x="10" y="36.5" width="5" height="5" fill="#6F93BD" />
    </svg>
  );
}
