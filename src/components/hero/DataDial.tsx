import sMark from "@/assets/spaceforge-s-mark.png";

const S_PATH = "M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14";
const CX = 140;
const CY = 140;

/** Rounded-ish pentagon points at radius r, rotated by `deg`. */
function pentagon(r: number, deg: number): string {
  return Array.from({ length: 5 }, (_, i) => {
    const a = ((deg - 90 + i * 72) * Math.PI) / 180;
    return `${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

/* Coordinate labels around the dial, like a compass ring. */
const COORDS = Array.from({ length: 12 }, (_, i) => {
  const deg = i * 30;
  const a = ((deg - 90) * Math.PI) / 180;
  const r = 132;
  return {
    deg,
    label: `${String(deg).padStart(3, "0")}°`,
    x: CX + r * Math.cos(a),
    y: CY + r * Math.sin(a),
  };
});

/* Concentric pentagons spiralling inward, outermost first.
   The innermost ring stops well clear of the monogram so the "S"
   sits in open space, like a marker at the centre of a scope. */
const RINGS = Array.from({ length: 8 }, (_, i) => ({
  r: 118 - i * 7.5,
  rot: i * -9,
}));

/** Decorative measurement dial, not a live analysis or progress indicator. */
export default function DataDial({ still }: { still: boolean }) {
  return (
    <div className="sf-data-dial" aria-hidden="true">
      <div className="sf-data-core">
        <svg viewBox="-14 -6 308 292" className="sf-data-rings" overflow="visible">
          <defs>
            <linearGradient id="sf-penta-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" style={{ stopColor: "hsl(var(--foreground))" }} />
              <stop offset="55%" style={{ stopColor: "hsl(var(--foreground))" }} />
              <stop offset="100%" style={{ stopColor: "hsl(var(--data-signal))" }} />
            </linearGradient>
          </defs>
          <g className="sf-data-coords">
            {COORDS.map((c) => (
              <text
                key={c.deg}
                x={c.x}
                y={c.y}
                className="sf-data-coord"
                textAnchor="middle"
                dominantBaseline="middle"
              >
                {c.label}
              </text>
            ))}
          </g>
          <g className={still ? "sf-data-pentas is-still" : "sf-data-pentas"}>
            {RINGS.map((ring, i) => (
              <polygon
                key={i}
                points={pentagon(ring.r, ring.rot)}
                className="sf-data-penta"
                stroke="url(#sf-penta-grad)"
                pathLength={1}
                style={{ animationDelay: `${i * 140}ms`, opacity: 1 - i * 0.06 }}
              />
            ))}
          </g>
        </svg>
        <div className="sf-data-monogram">
          <img src={sMark} width={84} height={84} alt="SpaceForge" draggable={false} className="sf-data-monogram-img" />
          {!still && (
            <svg viewBox="0 0 48 48" className="sf-data-monogram-flow" aria-hidden="true">
              <path className="sf-mark-flow" pathLength={1} d={S_PATH} fill="none" stroke="hsl(var(--foreground))" strokeWidth="4.5" strokeLinejoin="miter" />
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
