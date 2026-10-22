import BrandMark from "@/components/BrandMark";

/** Decorative data propagation, not a live analysis or progress indicator. */
export default function DataDial({ still }: { still: boolean }) {
  return (
    <div className="sf-data-dial" aria-hidden="true">
      <svg className="sf-data-connections" viewBox="0 0 720 280">
        <g className="sf-data-guide">
          <path d="M20 80 H170 L232 120 H276 M20 200 H164 L224 162 H276 M444 120 H494 L552 80 H700 M444 162 H500 L558 200 H700" />
          <path d="M20 88 H164 L226 128 H276 M444 154 H506 L564 192 H700" />
        </g>
        <g className="sf-data-packets">
          <path pathLength="1" d="M20 80 H170 L232 120 H276" />
          <path pathLength="1" d="M20 200 H164 L224 162 H276" />
          <path pathLength="1" d="M444 120 H494 L552 80 H700" />
          <path pathLength="1" d="M444 162 H500 L558 200 H700" />
        </g>
        <g className="sf-data-labels">
          <text x="24" y="62">ROWS / COLUMNS</text>
          <text x="24" y="226">Σx · μ · Δ%</text>
          <text x="696" y="62" textAnchor="end">TRENDS / SIGNALS</text>
          <text x="696" y="226" textAnchor="end">INSIGHTS / DECISIONS</text>
        </g>
      </svg>
      <div className="sf-data-core">
        <svg viewBox="0 0 280 280" className="sf-data-rings">
          <circle className="sf-data-guide" cx="140" cy="140" r="126" />
          <g className="sf-data-ticks">
            {Array.from({ length: 80 }, (_, i) => <line key={i} x1="140" y1="17" x2="140" y2={i % 5 === 0 ? "27" : "21"} transform={`rotate(${i * 4.5} 140 140)`} />)}
          </g>
          <g className="sf-data-turn">
            <circle cx="140" cy="140" r="106" className="sf-data-arc" strokeDasharray="118 548" />
            <path d="M140 29 V39 M135 34 H145" className="sf-data-pointer" />
          </g>
          <g className="sf-data-turn-inner"><circle cx="140" cy="140" r="89" className="sf-data-arc" strokeDasharray="44 38 82 395" /></g>
          <path d="M112 62 H168 M112 218 H168" className="sf-data-guide" />
          <text x="140" y="247" textAnchor="middle" className="sf-data-labels">SPACEFORGE / ANALYTICS</text>
        </svg>
        <BrandMark size={112} animated={!still} className="sf-data-monogram" />
      </div>
    </div>
  );
}