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

/* Concentric pentagons spiralling inward, outermost first. */
const RINGS = Array.from({ length: 8 }, (_, i) => ({
  r: 116 - i * 10,
  rot: i * -9,
}));

/** Decorative measurement dial, not a live analysis or progress indicator. */
export default function DataDial({ still }: { still: boolean }) {
  return (
    <div className="sf-data-dial" aria-hidden="true">
      <div className="sf-data-core">
        <svg viewBox="0 0 280 280" className="sf-data-rings">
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
                pathLength={1}
                style={{ animationDelay: `${i * 140}ms`, opacity: 1 - i * 0.06 }}
              />
            ))}
          </g>
        </svg>
        <div className="sf-data-monogram">
          <img src={sMark} width={104} height={104} alt="SpaceForge" draggable={false} className="sf-data-monogram-img" />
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
