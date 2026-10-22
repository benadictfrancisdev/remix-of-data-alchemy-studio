import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import DataDial from "@/components/hero/DataDial";
import ScienceField from "@/components/hero/ScienceField";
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
  useEffect(() => {
    if (document.getElementById("sf-editorial-font")) return;
    const link = document.createElement("link");
    link.id = "sf-editorial-font";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap";
    document.head.appendChild(link);
  }, []);
  return (
    <section className={`sf-hero sf-analytics-hero relative pt-28 pb-14 sm:pt-32 sm:pb-16 bg-background overflow-hidden ${still ? "sf-still" : ""}`}>
      <ScienceField still={still} />
      <div className="sf-grid-bg" aria-hidden="true" />
      <Button variant="outline" size="sm"
        type="button"
        onClick={toggle}
        disabled={reduced}
        aria-pressed={paused}
        className="absolute right-4 top-20 z-20 inline-flex items-center gap-1.5 rounded-md border border-border bg-card/80 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider text-muted-foreground hover:text-foreground disabled:opacity-60"
        title={reduced ? "Animations are off because your device asks for reduced motion" : undefined}
      >
        {still ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
        {reduced ? "Motion reduced" : paused ? "Play animations" : "Pause animations"}
      </Button>

      <div className="relative container mx-auto px-5 sm:px-6 max-w-5xl text-center">
        <p className="sf-hero-eyebrow text-xs font-mono text-muted-foreground">AI BUSINESS REPORTING ASSISTANT</p>
        <DataDial still={still} />

        <h1 className="sf-hero-brand sf-editorial sf-snap mt-2 text-foreground" style={{ animationDelay: "120ms" }}>Space<span className="sf-brand-blue">Forge</span></h1>
        <h2 className="sf-editorial sf-hero-promise sf-snap mt-4 text-foreground" style={{ animationDelay: "240ms" }}>A clearer view of your data.</h2>
        <p className="sf-snap mx-auto mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "360ms" }}>
          Turn your spreadsheets into executive dashboards, meaningful trends, and answers in plain English.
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
