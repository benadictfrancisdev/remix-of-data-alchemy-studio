import sMark from "@/assets/spaceforge-s-mark.png";

const S_PATH = "M34 13 H19 L13 19 V21 L18 26 H30 L35 31 V33 L29 39 H14";

/** Decorative measurement dial, not a live analysis or progress indicator. */
export default function DataDial({ still }: { still: boolean }) {
  return (
    <div className="sf-data-dial" aria-hidden="true">
      <div className="sf-data-core">
        <svg viewBox="0 0 280 280" className="sf-data-rings">
          <circle className="sf-data-guide" cx="140" cy="140" r="126" />
          <g className="sf-data-ticks">
            {Array.from({ length: 48 }, (_, i) => <line key={i} className={i % 4 === 0 ? "sf-data-tick-major" : undefined} x1="140" y1="21" x2="140" y2={i % 4 === 0 ? "30" : "25"} transform={`rotate(${i * 7.5} 140 140)`} />)}
          </g>
          <circle cx="140" cy="140" r="101" className="sf-data-track" />
          <g className="sf-data-turn">
            <circle cx="140" cy="140" r="101" className="sf-data-arc" pathLength="1" strokeDasharray="0.22 0.78" />
            <circle cx="241" cy="140" r="2.5" className="sf-data-tip" />
          </g>
          <circle cx="140" cy="140" r="76" className="sf-data-inner" />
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
