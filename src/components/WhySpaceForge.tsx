import { memo } from "react";
import { Upload, BarChart3, Zap, Sparkles } from "lucide-react";

const WhySpaceForge = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6">
        {/* Title */}
        <h2 className="text-3xl md:text-5xl font-bold text-center text-foreground mb-16">
          Why teams prefer <span className="text-primary">SpaceForge</span>
        </h2>

        {/* Bento grid */}
        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {/* Card 1 — 10K+ */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <p className="text-5xl font-bold text-primary mb-2">10K+</p>
            <p className="text-lg font-bold text-foreground mb-2">Datasets already processed on SpaceForge</p>
            <p className="text-sm text-muted-foreground leading-relaxed">
              From startups to enterprises — teams trust SpaceForge to clean, analyze, and generate insights every single day.
            </p>
          </div>

          {/* Card 2 — Instant insights */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <p className="text-lg font-bold text-foreground mb-2">Instant insights from your data at any time</p>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Upload once — SpaceForge continuously syncs, cleans and surfaces patterns so you're always decision-ready.
            </p>
            <div className="flex items-center justify-center gap-6">
              <div className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-2xl bg-foreground flex items-center justify-center">
                  <Upload className="w-6 h-6 text-background" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">RAW DATA</span>
              </div>
              <span className="text-xs font-semibold text-primary bg-primary/10 px-3 py-1 rounded-full">AI ENGINE</span>
              <div className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-2xl bg-foreground flex items-center justify-center">
                  <BarChart3 className="w-6 h-6 text-background" />
                </div>
                <span className="text-xs text-muted-foreground font-medium">INSIGHTS</span>
              </div>
            </div>
          </div>

          {/* Card 3 — High Accuracy */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <p className="text-lg font-bold text-foreground mb-2">High Accuracy</p>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              No data volatility. Generate reliable insights without compromising accuracy. Our AI self-corrects and validates every result.
            </p>
            <div className="flex items-center gap-8">
              <div className="flex-1 space-y-3">
                {[
                  { label: "Cleaning", value: 99 },
                  { label: "Analysis", value: 98 },
                  { label: "Prediction", value: 94 },
                ].map((bar) => (
                  <div key={bar.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-16">{bar.label}</span>
                    <div className="flex-1 h-2 rounded-full bg-primary/10">
                      <div className="h-2 rounded-full bg-primary" style={{ width: `${bar.value}%` }} />
                    </div>
                    <span className="text-xs font-semibold text-foreground w-8">{bar.value}%</span>
                  </div>
                ))}
              </div>
              {/* Circular gauge */}
              <div className="relative w-24 h-24 flex-shrink-0">
                <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--border))" strokeWidth="8" />
                  <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 42 * 0.98} ${2 * Math.PI * 42}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-bold text-foreground">98%</span>
                  <span className="text-[10px] text-primary">Accuracy</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card 4 — Avg Processing */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <p className="text-xs font-semibold tracking-widest uppercase text-primary mb-2">Avg. Processing</p>
            <p className="text-5xl font-bold text-foreground mb-2">5 min</p>
            <p className="text-lg font-bold text-foreground mb-2">From upload to insight</p>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Most datasets are fully cleaned, analyzed, and dashboard-ready in under 5 minutes — regardless of size or complexity.
            </p>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-orange-600 bg-orange-500/10 px-3 py-1.5 rounded-full">
                <Zap className="w-3 h-3" /> Real-time processing
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-3 py-1.5 rounded-full">
                <Sparkles className="w-3 h-3" /> Auto-optimized
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(WhySpaceForge);
