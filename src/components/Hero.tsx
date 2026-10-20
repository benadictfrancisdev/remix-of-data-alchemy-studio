import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

/** Fine-line silver data structure — concentric rotated hexagons. */
function SilverStructure() {
  const rings = Array.from({ length: 9 }, (_, i) => i);
  return (
    <svg viewBox="0 0 400 400" className="w-full h-full" aria-hidden="true">
      <defs>
        <filter id="sf-glow" x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <g className="sf-spin-slow" filter="url(#sf-glow)" fill="none" stroke="hsl(var(--foreground))" strokeLinejoin="round">
        {rings.map((i) => {
          const r = 175 - i * 14;
          const pts = Array.from({ length: 6 }, (_, k) => {
            const a = (Math.PI / 3) * k + i * 0.13;
            return `${200 + r * Math.cos(a)},${200 + r * Math.sin(a)}`;
          }).join(" ");
          return <polygon key={i} points={pts} strokeWidth={i === 0 ? 3 : 1.6} strokeOpacity={1 - i * 0.09} />;
        })}
      </g>
    </svg>
  );
}

export default function Hero() {
  return (
    <section className="relative pt-32 pb-16 sm:pt-40 sm:pb-24 bg-background">
      <div className="container mx-auto px-5 sm:px-6 max-w-6xl">
        <div className="grid lg:grid-cols-[1.4fr_1fr] gap-12 items-center">
          <div>
            <h1 className="sf-display text-foreground text-[clamp(2.5rem,6.2vw,5rem)]">
              <span className="whitespace-nowrap">Your data.</span><br /><span className="whitespace-nowrap">Clearer decisions.</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl leading-relaxed text-muted-foreground max-w-xl">
              SpaceForge brings in your spreadsheets, finds the patterns, answers your questions in plain English and turns the findings into dashboards.
            </p>
            <div className="flex flex-wrap gap-3 mt-9">
              <Link to="/auth" className="sf-btn-silver inline-flex items-center gap-2 h-12 px-6 rounded-md text-sm font-semibold transition">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/data-agent?demo=true&tab=upload" className="inline-flex items-center h-12 px-6 rounded-md text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-muted transition">
                Explore SpaceForge
              </Link>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">Try it with sample data — no account needed. Your raw data stays in your browser.</p>
          </div>
          <div className="relative mx-auto w-full max-w-[420px] aspect-square">
            <SilverStructure />
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-border grid grid-cols-2 md:grid-cols-5 gap-6 text-sm">
          {["Bring in data", "Understand", "Analyze", "Inspect findings", "Save & share"].map((s, i) => (
            <div key={s}>
              <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              <p className="mt-1 text-foreground font-medium">{s}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
