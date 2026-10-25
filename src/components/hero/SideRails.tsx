import { ArrowDown, FileSpreadsheet, ChartNoAxesCombined, TrendingUp, ShieldCheck } from "lucide-react";

// Illustrative sample only: no AI requests, real account data or cloud operations.
function Rail({ side }: { side: "left" | "right" }) {
  const input = side === "left";
  return (
    <aside className={`sf-rail sf-rail-${side}`} aria-label={input ? "Sample spreadsheet" : "Sample revenue insight"}>
      <div className="sf-rail-line" />
      <div className="sf-rail-ticks" aria-hidden="true">
        {Array.from({ length: 21 }, (_, i) => (
          <span key={i} className={`sf-rail-tick${i % 5 === 0 ? " sf-rail-tick-major" : ""}`} />
        ))}
      </div>
      <div className="sf-rail-panel">
        <div className="sf-rail-heading">{input ? <FileSpreadsheet /> : <ChartNoAxesCombined />}<span>{input ? "Monthly sales" : "Revenue trend"}</span></div>
        <span className="sf-rail-caption">Sample · ₹ thousands</span>
        {input ? (
          <div className="sf-rail-sheet">
            <div className="sf-rail-sheet-head"><span>Month</span><span>Revenue</span></div>
            {[["Jan", "412"], ["Feb", "438"], ["Mar", "425"], ["Dec", "601"]].map(([month, value], i) => (
              <div className="sf-rail-row" key={month} style={{ animationDelay: `${i * 700}ms` }}><span>{month}</span><span>{value}</span></div>
            ))}
          </div>
        ) : (
          <div className="sf-rail-spark">
            <svg viewBox="0 0 160 80" role="img" aria-label="Sample revenue rises from 412 to 601">
              <path className="sf-rail-chart-grid" d="M0 20H160 M0 40H160 M0 60H160" />
              <polyline points="0,70 14,61 29,66 43,54 58,44 72,50 87,39 101,30 116,35 130,23 145,14 160,6" fill="none" className="sf-rail-spark-line" pathLength="1" />
            </svg>
            <div className="sf-rail-axis"><span>Jan</span><span>Dec</span></div>
          </div>
        )}
      </div>
      <ArrowDown className="sf-rail-arrow" aria-hidden="true" />
      <div className="sf-rail-panel sf-rail-result">
        <div className="sf-rail-heading">{input ? <ShieldCheck /> : <TrendingUp />}<span>{input ? "Browser-only rows" : "Sales growth"}</span></div>
        {input ? <p className="sf-rail-note">Raw data stays private.</p> : <><p className="sf-rail-value">+{((601 - 412) / 412 * 100).toFixed(1)}%</p><p className="sf-rail-note">Jan → Dec · sample</p></>}
      </div>
    </aside>
  );
}

export default function SideRails({ still }: { still: boolean }) {
  return (
    <div className={still ? "sf-side-rails sf-still" : "sf-side-rails"}>
      <Rail side="left" />
      <Rail side="right" />
    </div>
  );
}
