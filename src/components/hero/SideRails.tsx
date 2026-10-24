// Decorative vertical data rails flanking the hero on wide screens.
// Purely ornamental: abstract bars, ticks and notation — no real dataset figures.

const LEFT_LABELS = ["n = 12", "x̄ +Δ%", "β₁ trend", "σ spread", "r → 1", "ŷ next"];
const RIGHT_LABELS = ["Σx rows", "μ mean", "ρ corr", "λ rate", "∇ drift", "∂y/∂x"];

function Rail({ side, labels }: { side: "left" | "right"; labels: string[] }) {
  const bars = [34, 58, 44, 72, 52, 86, 64, 92, 48, 70];
  return (
    <div className={`sf-rail sf-rail-${side}`} aria-hidden="true">
      <div className="sf-rail-line" />
      <div className="sf-rail-ticks">
        {Array.from({ length: 21 }, (_, i) => (
          <span key={i} className={`sf-rail-tick${i % 5 === 0 ? " sf-rail-tick-major" : ""}`} />
        ))}
      </div>
      <div className="sf-rail-panel sf-snap" style={{ animationDelay: "900ms" }}>
        <span className="sf-rail-caption">sample · series</span>
        <div className="sf-rail-bars">
          {bars.map((h, i) => (
            <span
              key={i}
              className="sf-rail-bar"
              style={{ height: `${h}%`, animationDelay: `${i * 90}ms` }}
            />
          ))}
        </div>
      </div>
      <div className="sf-rail-labels">
        {labels.map((t, i) => (
          <span key={t} className="sf-rail-label" style={{ animationDelay: `${700 + i * 140}ms` }}>{t}</span>
        ))}
      </div>
      <div className="sf-rail-panel sf-rail-panel-bottom sf-snap" style={{ animationDelay: "1100ms" }}>
        <span className="sf-rail-caption">insight · out</span>
        <div className="sf-rail-spark">
          <svg viewBox="0 0 120 40" preserveAspectRatio="none">
            <polyline
              points="0,30 15,26 30,28 45,18 60,22 75,12 90,16 105,6 120,10"
              fill="none"
              className="sf-rail-spark-line"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function SideRails({ still }: { still: boolean }) {
  return (
    <>
      <Rail side="left" labels={LEFT_LABELS} />
      <Rail side="right" labels={RIGHT_LABELS} />
    </>
  );
}
