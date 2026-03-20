import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, TrendingDown, Users, Package, TrendingUp, Brain } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";

const insightPreviews = [
  { icon: TrendingDown, text: "Revenue dropped 14% — Region South is the root cause", color: "text-destructive", bg: "bg-destructive/10" },
  { icon: Users, text: "New customers aren't returning after first purchase", color: "text-amber-500", bg: "bg-amber-500/10" },
  { icon: Package, text: "Product A drives 60% of total growth", color: "text-primary", bg: "bg-primary/10" },
  { icon: TrendingUp, text: "Sales predicted to decline 8% next month", color: "text-destructive", bg: "bg-destructive/10" },
];

const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-20 pb-10 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">

          {/* Left — Copy */}
          <div className="text-left">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-5 animate-fade-in bg-primary/5 border border-primary/20 rounded-full px-4 py-1.5">
              <Brain className="w-3.5 h-3.5" />
              AI Decision Intelligence Engine
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-[3.4rem] font-extrabold text-foreground mb-6 animate-slide-up leading-[1.1] tracking-tight">
              Upload your data.{" "}
              <span className="gradient-text">
                Get decisions, not dashboards.
              </span>
            </h1>

            <p className="text-base md:text-lg text-muted-foreground mb-8 animate-slide-up leading-relaxed max-w-lg" style={{ animationDelay: "0.1s" }}>
              SpaceForge turns raw data into instant insights, predictions, and recommendations. No analyst required.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-start gap-3 mb-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link to="/data-agent">
                <Button className="rounded-full px-8 py-3.5 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold tracking-wider uppercase btn-shimmer">
                  Analyze My Data <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button
                variant="outline"
                className="rounded-full px-8 py-3.5 gap-2 border-border text-foreground hover:bg-secondary text-sm font-bold tracking-wider uppercase"
                onClick={() => setDemoOpen(true)}
              >
                <Play className="w-4 h-4" /> Try Demo Dataset
              </Button>
            </div>

            {/* 3-step flow */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground animate-slide-up" style={{ animationDelay: "0.25s" }}>
              <span className="font-semibold text-foreground">Upload</span>
              <span>→</span>
              <span className="font-semibold text-foreground">AI Analysis</span>
              <span>→</span>
              <span className="font-semibold text-primary">Instant Decisions</span>
              <span className="ml-2 text-muted-foreground">· 10 seconds</span>
            </div>
          </div>

          {/* Right — Insight Preview Card */}
          <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="rounded-2xl border border-border bg-card/90 backdrop-blur-sm p-6 shadow-card">
              <div className="flex items-center gap-2 mb-5">
                <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                <span className="text-xs font-semibold tracking-[0.15em] uppercase text-muted-foreground">
                  Decision Intelligence — Live
                </span>
              </div>

              <div className="space-y-3">
                {insightPreviews.map((insight, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-3 rounded-xl border border-border bg-secondary/40 transition-all hover:bg-secondary/60"
                    style={{ animationDelay: `${0.35 + i * 0.08}s` }}
                  >
                    <div className={`w-8 h-8 rounded-lg ${insight.bg} flex items-center justify-center shrink-0`}>
                      <insight.icon className={`w-4 h-4 ${insight.color}`} />
                    </div>
                    <p className="text-sm font-medium text-foreground">{insight.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                <span className="text-[10px] font-semibold tracking-widest uppercase text-muted-foreground">
                  4 decisions · 10s analysis
                </span>
                <Link to="/data-agent" className="text-xs font-bold text-primary hover:underline">
                  View Full Report →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
};

export default Hero;
