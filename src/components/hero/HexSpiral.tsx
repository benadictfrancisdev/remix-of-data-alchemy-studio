/** Decorative glowing wireframe hexagon spiral. Pure SVG and CSS; no data or network use. */
const LAYERS = 9;

function hexPoints(r: number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a = (Math.PI / 180) * (60 * k - 90);
    return `${(200 + r * Math.cos(a)).toFixed(1)},${(200 + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");
}

export default function HexSpiral() {
  return (
    <svg className="sf-hex" viewBox="0 0 400 400" fill="none" aria-hidden="true">
      {Array.from({ length: LAYERS }, (_, i) => {
        const style = {
          "--a0": `${8 + i * 12}deg`,
          "--a1": `${8 + i * 12 + 18 + i * 7}deg`,
          "--d": `${10 + i * 1.5}s`,
        } as React.CSSProperties;
        return (
          <g key={i} style={style}>
            <polygon
              points={hexPoints(172 - i * 13.5)}
              stroke="currentColor"
              strokeWidth={5.5 - i * 0.4}
              strokeLinejoin="round"
              opacity={1 - i * 0.085}
            />
          </g>
        );
      })}
    </svg>
  );
}
