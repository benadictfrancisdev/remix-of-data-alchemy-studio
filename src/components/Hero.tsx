import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import HexSpiral from "@/components/hero/HexSpiral";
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

const sources = ["Excel", "CSV", "Google Sheets", "JSON", "PDF tables", "Tally Prime", "Zoho Books", "Vyapar", "Busy"];

export default function Hero() {
  const { still, paused, reduced, toggle } = useHeroMotion();
  const motionLabel = reduced ? "Motion reduced" : paused ? "Play animations" : "Pause animations";
  return (
    <section className={`sf-hero sf-gr-hero relative bg-background overflow-hidden ${still ? "sf-still" : ""}`}>
      <div className="container mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="sf-snap font-mono text-xs uppercase text-muted-foreground">AI business reporting assistant</p>
            <h1 className="sf-gr-h1 sf-snap mt-5 text-foreground">
              <span className="sr-only">SpaceForge — </span>Your data.<br />Better decisions.
            </h1>
            <p className="sf-snap mt-6 max-w-md text-lg sm:text-xl leading-snug text-foreground/80">
              SpaceForge turns your spreadsheets into executive dashboards, trends and answers in plain English.
            </p>
            <div className="sf-snap mt-9 flex flex-wrap gap-4">
              <Button asChild variant="hero" size="default"><Link to="/data-agent?demo=true&tab=upload">Try with sample data <ArrowRight /></Link></Button>
              <Button asChild variant="outline" size="default"><Link to="/auth">Get started</Link></Button>
            </div>
            <p className="sf-snap mt-5 text-sm text-muted-foreground">No account needed to explore. Your raw data stays in your browser.</p>
          </div>
          <div className="relative">
            <HexSpiral />
            <Button variant="ghost" size="sm" type="button" onClick={toggle} disabled={reduced} aria-pressed={paused}
              aria-label={motionLabel}
              title={reduced ? "Animations are off because your device asks for reduced motion" : undefined}
              className="absolute bottom-0 right-0 gap-1.5 font-mono text-[11px] uppercase text-muted-foreground hover:text-foreground disabled:opacity-60">
              {still ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{motionLabel}</span>
            </Button>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3">
          <span className="text-xs text-muted-foreground">Works with the tools<br className="hidden sm:block" /> you already use</span>
          {sources.map((s) => (
            <span key={s} className="text-sm font-medium text-foreground/70">{s}</span>
          ))}
        </div>

        <div className="sf-gr-frame mt-12" data-scroll-reveal>
          <div className="sf-gr-frame-inner sf-builder-product">
            <LiveCalculation still={still} />
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-3 border-y border-border">
          {metrics.map(([v, label]) => (
            <div key={label} className="px-3 py-5 sm:px-6 border-r last:border-r-0 border-border">
              <dt className="text-xs sm:text-sm text-muted-foreground">{label}</dt>
              <dd className="mt-2 text-3xl sm:text-4xl font-medium text-foreground"><StepCounter to={v} still={still} /></dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
