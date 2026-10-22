import BrandMark from "@/components/BrandMark";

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
        <BrandMark size={104} animated={!still} className="sf-data-monogram" />
      </div>
    </div>
  );
}