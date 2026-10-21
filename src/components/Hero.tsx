import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import BrandMark from "@/components/BrandMark";
import ScienceField from "@/components/hero/ScienceField";
import LiveCalculation from "@/components/hero/LiveCalculation";
import OrbitScene from "@/components/hero/OrbitScene";
import { useHeroMotion } from "@/hooks/useHeroMotion";

function StepCounter({ to, still }: { to: number; still: boolean }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (still || to <= 0) { setN(to); return; }
    let v = 0;
    const t: ReturnType<typeof setInterval> = setInterval(() => { v += 1; setN(v); if (v >= to) clearInterval(t); }, Math.max(60, 900 / to));
    return () => clearInterval(t);
  }, [to, still]);
  return <span className="tabular-nums">{n}</span>;
}

const metrics: [number, string][] = [
  [9, "Data sources supported"],
  [5, "Steps from file to answer"],
  [0, "Raw rows sent to AI"],
];

export default function Hero() {
  const { still, paused, reduced, toggle } = useHeroMotion();
  const ticks = Array.from({ length: 72 });
  return (
    <section className={`sf-hero relative pt-28 pb-14 sm:pt-32 sm:pb-16 bg-background overflow-hidden ${still ? "sf-still" : ""}`}>
      <ScienceField still={still} />
      <div className="sf-grid-bg" aria-hidden="true" />
      <OrbitScene />
      <button
        type="button"
        onClick={toggle}
        disabled={reduced}
        aria-pressed={paused}
        className="absolute right-4 top-20 z-20 inline-flex items-center gap-1.5 rounded-md border border-border bg-card/80 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground disabled:opacity-60"
        title={reduced ? "Animations are off because your device asks for reduced motion" : undefined}
      >
        {still ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        {reduced ? "Motion reduced" : paused ? "Play animations" : "Pause animations"}
      </button>

      <div className="relative container mx-auto px-5 sm:px-6 max-w-5xl text-center">
        <div className="sf-dial sf-snap" aria-hidden="true">
          <svg viewBox="0 0 200 200" className="sf-dial-ticks">
            {ticks.map((_, i) => (
              <line key={i} x1="100" y1="3" x2="100" y2={i % 6 === 0 ? 14 : 8}
                stroke="currentColor" strokeWidth={i % 6 === 0 ? 1.5 : 0.7}
                transform={`rotate(${i * 5} 100 100)`} />
            ))}
          </svg>
          <svg viewBox="0 0 200 200" className="sf-dial-sweep">
            <defs>
              <linearGradient id="sf-sweep" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--sf-silver-blue)" stopOpacity="0" />
                <stop offset="100%" stopColor="var(--sf-silver-blue)" stopOpacity="0.35" />
              </linearGradient>
            </defs>
            <path d="M100 100 L100 20 A80 80 0 0 1 156.6 43.4 Z" fill="url(#sf-sweep)" />
          </svg>
          <svg viewBox="0 0 200 200" className="sf-dial-arm">
            <circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" strokeOpacity="0.18" />
            <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeOpacity="0.1" strokeDasharray="2 4" />
            <rect x="97" y="17" width="6" height="6" fill="var(--sf-silver-blue)" />
            <rect x="98" y="177" width="4" height="4" fill="currentColor" />
          </svg>
          <svg viewBox="0 0 200 200" className="sf-dial-readout">
            <text x="100" y="140" textAnchor="middle" fontSize="6" opacity="0.6" fill="currentColor" fontFamily="'Geist Mono', monospace">SF-01 · CORE</text>
          </svg>
          <span className="relative z-10"><BrandMark size={104} animated /></span>
          <span className="sf-scan sf-scan-dial" />
        </div>

        <h1 className="sf-hero-brand sf-snap mt-4 font-semibold tracking-tight text-foreground" style={{ animationDelay: "120ms" }}>Space<span className="sf-brand-blue">Forge</span></h1>
        <h2 className="sf-snap mt-5 text-2xl sm:text-3xl lg:text-4xl font-medium tracking-tight text-foreground leading-tight" style={{ animationDelay: "240ms" }}>Turn spreadsheets into clearer decisions.</h2>
        <p className="sf-snap mx-auto mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "360ms" }}>
          Find what changed, understand why, and share the numbers that matter — with dashboards and answers in plain English.
        </p>
        <div className="sf-snap flex flex-wrap justify-center gap-3 mt-8" style={{ animationDelay: "480ms" }}>
          <Button asChild variant="hero" size="lg"><Link to="/data-agent?demo=true&tab=upload">Try with sample data <ArrowRight /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/auth">Get started</Link></Button>
        </div>
        <p className="sf-snap mt-5 text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center justify-center gap-2" style={{ animationDelay: "560ms" }}><ShieldCheck className="h-4 w-4" />No account needed to explore. Your raw data stays in your browser.</p>

        <div className="sf-snap" style={{ animationDelay: "680ms" }}>
          <LiveCalculation still={still} />
        </div>

        <dl className="sf-snap mt-6 grid grid-cols-3 border border-border rounded-md overflow-hidden max-w-3xl mx-auto" style={{ animationDelay: "800ms" }}>
          {metrics.map(([v, label]) => (
            <div key={label} className="relative px-3 py-5 border-r last:border-r-0 border-border bg-card overflow-hidden">
              <dt className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
              <dd className="mt-2 text-2xl sm:text-3xl font-semibold text-foreground"><StepCounter to={v} still={still} /></dd>
              <span className="sf-scan" />
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
