import { useEffect, useRef, useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import BrandMark from "@/components/BrandMark";

function StepCounter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(to); return; }
    if (to <= 0) { setN(0); return; }
    let v = 0;
    const t: ReturnType<typeof setInterval> = setInterval(() => {
      v += 1; setN(v); if (v >= to) clearInterval(t);
    }, Math.max(60, 900 / Math.max(to, 1)));
    return () => clearInterval(t);
  }, [to]);
  return <span ref={ref} className="tabular-nums">{n}{suffix}</span>;
}

const metrics: [number, string, string][] = [
  [9, "", "Data sources supported"],
  [5, "", "Steps from file to answer"],
  [0, "", "Raw rows sent to AI"],
];

export default function Hero() {
  const ticks = Array.from({ length: 60 });
  return (
    <section className="relative pt-28 pb-14 sm:pt-32 sm:pb-16 bg-background overflow-hidden">
      <div className="sf-grid-bg" aria-hidden="true" />
      <div className="relative container mx-auto px-5 sm:px-6 max-w-5xl text-center">
        <div className="sf-dial sf-snap" style={{ animationDelay: "0ms" }} aria-hidden="true">
          <svg viewBox="0 0 200 200" className="sf-dial-ticks">
            {ticks.map((_, i) => (
              <line key={i} x1="100" y1="4" x2="100" y2={i % 5 === 0 ? 14 : 9}
                stroke="currentColor" strokeWidth={i % 5 === 0 ? 1.5 : 0.75}
                transform={`rotate(${i * 6} 100 100)`} />
            ))}
          </svg>
          <svg viewBox="0 0 200 200" className="sf-dial-arm">
            <circle cx="100" cy="100" r="78" fill="none" stroke="currentColor" strokeOpacity="0.15" />
            <rect x="97" y="18" width="6" height="6" fill="var(--sf-silver-blue)" />
          </svg>
          <span className="relative z-10"><BrandMark size={104} /></span>
          <span className="sf-scan" />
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
        <dl className="sf-snap mt-12 grid grid-cols-3 border border-border rounded-md overflow-hidden max-w-2xl mx-auto" style={{ animationDelay: "680ms" }}>
          {metrics.map(([v, s, label]) => (
            <div key={label} className="relative px-3 py-5 border-r last:border-r-0 border-border bg-card overflow-hidden">
              <dt className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.14em] text-muted-foreground">{label}</dt>
              <dd className="mt-2 text-2xl sm:text-3xl font-semibold text-foreground"><StepCounter to={v} suffix={s} /></dd>
              <span className="sf-scan" />
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
