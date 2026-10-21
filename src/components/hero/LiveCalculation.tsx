import { useEffect, useMemo, useState } from "react";

/** Fixed sample monthly revenue (in ₹ thousands). Every figure below is computed from it, not invented. */
const SAMPLE = [412, 438, 425, 461, 489, 472, 506, 531, 518, 554, 579, 601];

function stats(xs: number[]) {
  const n = xs.length;
  const mean = xs.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(xs.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  const tMean = (n - 1) / 2;
  let num = 0, den = 0;
  xs.forEach((y, t) => { num += (t - tMean) * (y - mean); den += (t - tMean) ** 2; });
  const slope = num / den;
  const growth = ((xs[n - 1] - xs[0]) / xs[0]) * 100;
  const forecast = mean + slope * (n - tMean);
  return { n, mean, sd, slope, growth, forecast };
}

export default function LiveCalculation({ still }: { still: boolean }) {
  const s = useMemo(() => stats(SAMPLE), []);
  const rows: [string, string, string][] = [
    ["n", "count(rows)", String(s.n)],
    ["x̄", "Σx / n", s.mean.toFixed(1)],
    ["σ", "√(Σ(x−x̄)² / (n−1))", s.sd.toFixed(1)],
    ["β₁", "trend per month", `+${s.slope.toFixed(1)}`],
    ["Δ%", "first → last", `+${s.growth.toFixed(1)}%`],
    ["ŷ₁₃", "next month", s.forecast.toFixed(0)],
  ];
  const [step, setStep] = useState(still ? rows.length : 0);
  useEffect(() => {
    if (still) { setStep(rows.length); return; }
    const t: ReturnType<typeof setInterval> = setInterval(() => setStep((v) => (v >= rows.length + 3 ? 0 : v + 1)), 700);
    return () => clearInterval(t);
  }, [still, rows.length]);
  const max = Math.max(...SAMPLE), min = Math.min(...SAMPLE);

  return (
    <div className="relative mx-auto mt-12 max-w-3xl rounded-md border border-border bg-card/80 backdrop-blur text-left overflow-hidden">
      <div className="flex items-center justify-between border-b border-border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        <span>Live calculation · sample revenue</span>
        <span className="flex items-center gap-2"><span style={{ background: "var(--sf-silver-blue)" }} className={`h-1.5 w-1.5 ${still ? "" : "sf-blink"}`} />computed in browser</span>
      </div>
      <div className="grid sm:grid-cols-[1.1fr_1fr]">
        <div className="relative p-4 border-b sm:border-b-0 sm:border-r border-border">
          <div className="flex h-28 items-end gap-1.5">
            {SAMPLE.map((v, i) => (
              <div key={i} className="relative flex-1 h-full bg-secondary/40">
                <div className="sf-bar w-full" style={{ background: "linear-gradient(to top, color-mix(in srgb, var(--sf-silver-blue) 35%, transparent), var(--sf-silver-blue))", height: `${20 + ((v - min) / (max - min)) * 80}%`, animationDelay: `${i * 60}ms` }} />
              </div>
            ))}
          </div>
          <div className="mt-2 flex justify-between font-mono text-[10px] text-muted-foreground"><span>M01</span><span>M12</span></div>
          <span className="sf-scan" />
        </div>
        <ul className="p-4 space-y-1.5 font-mono text-xs">
          {rows.map(([sym, f, val], i) => (
            <li key={sym} className={`grid grid-cols-[2.5rem_1fr_auto] gap-2 transition-opacity ${i < step ? "opacity-100" : "opacity-20"}`}>
              <span className="text-[var(--sf-silver-blue)]">{sym}</span>
              <span className="text-muted-foreground truncate">{f}</span>
              <span className="text-foreground tabular-nums">{i < step ? val : "····"}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
