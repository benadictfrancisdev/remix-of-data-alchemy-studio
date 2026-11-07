import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import networkImage from "@/assets/spaceforge-data-network.jpg";
import LiveCalculation from "@/components/hero/LiveCalculation";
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
  return (
    <section className={`sf-hero sf-analytics-hero relative pt-28 pb-10 sm:pt-28 sm:pb-12 bg-background overflow-hidden ${still ? "sf-still" : ""}`}>
      <Button variant="outline" size="sm"
        type="button"
        onClick={toggle}
        disabled={reduced}
        aria-pressed={paused}
        aria-label={reduced ? "Motion reduced" : paused ? "Play animations" : "Pause animations"}
        className="absolute right-4 top-20 z-20 inline-flex items-center gap-1.5 rounded-md border border-border bg-card/80 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground disabled:opacity-60"
        title={reduced ? "Animations are off because your device asks for reduced motion" : undefined}
      >
        {still ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        <span className="hidden sm:inline">{reduced ? "Motion reduced" : paused ? "Play animations" : "Pause animations"}</span>
      </Button>

      <div className="sf-unkey-network" aria-hidden="true"><img src={networkImage} width={1536} height={1024} alt="" fetchPriority="high" /><span className="sf-network-signal" /></div>
      <div className="sf-unkey-copy relative container mx-auto px-5 sm:px-6 max-w-5xl text-center">
        <p className="sf-hero-eyebrow text-xs font-mono text-muted-foreground">AI BUSINESS REPORTING ASSISTANT</p>
        <h1 className="sf-hero-brand sf-snap text-foreground">SpaceForge<span className="block sf-builder-tagline mt-3">Your data. <span className="text-primary">Better decisions.</span></span></h1>
        <h2 className="sf-hero-promise sf-snap mt-4 text-foreground">One workspace from spreadsheet to dashboard.</h2>
        <p className="sf-snap mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
          Turn your spreadsheets into executive dashboards, meaningful trends, and answers in plain English.
        </p>
        <div className="sf-snap flex flex-wrap justify-center gap-3 mt-6">
          <Button asChild variant="hero" size="lg"><Link to="/data-agent?demo=true&tab=upload">Try with sample data <ArrowRight /></Link></Button>
          <Button asChild variant="outline" size="lg"><Link to="/auth">Get started</Link></Button>
        </div>
        <p className="sf-snap mt-4 text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center justify-center gap-2"><ShieldCheck className="h-4 w-4" />No account needed to explore. Your raw data stays in your browser.</p>

        <div className="sf-snap sf-builder-product" data-scroll-reveal>
          <LiveCalculation still={still} />
        </div>

        <dl className="sf-snap mt-6 grid grid-cols-3 border-y border-border overflow-hidden max-w-3xl mx-auto">
          {metrics.map(([v, label]) => (
            <div key={label} className="relative px-3 py-4 border-r last:border-r-0 border-border overflow-hidden">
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
