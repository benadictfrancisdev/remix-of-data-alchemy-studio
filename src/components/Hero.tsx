import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Upload, Sparkles, TrendingUp, AlertTriangle, Clock, BarChart3, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";

const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Column */}
          <div>
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-8 animate-fade-in">
              <Sparkles className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-semibold tracking-widest uppercase text-primary">AI-Powered Data Analytics</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-slide-up leading-[1.1]">
              Transform your{"\n"}data into{" "}
              <span className="text-primary">Actionable Insights.</span>
            </h1>

            {/* Subheadline */}
            <p className="text-base md:text-lg text-muted-foreground max-w-lg mb-10 animate-slide-up leading-relaxed" style={{ animationDelay: "0.1s" }}>
              Upload your data and let our AI agents clean, analyze, and visualize it. Generate dashboards, export PDF reports, and chat with your data in seconds.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-12 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link to="/auth">
                <Button className="rounded-full px-8 py-3 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap text-sm font-semibold">
                  Get Started Free <ArrowUpRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/data-agent">
                <Button variant="outline" className="rounded-full px-8 py-3 gap-2 border-primary/30 text-primary hover:bg-primary/10 whitespace-nowrap text-sm font-semibold">
                  <Upload className="w-4 h-4" /> Upload Data
                </Button>
              </Link>
            </div>

            {/* Trust Badge */}
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-500/8 border border-emerald-500/20 backdrop-blur-sm animate-slide-up max-w-fit" style={{ animationDelay: "0.25s" }}>
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <p className="text-xs text-muted-foreground leading-snug">
                <span className="font-semibold text-emerald-500">Your raw data never leaves your browser.</span>{" "}
                Only anonymized statistical summaries are processed by AI.
              </p>
            </div>

            {/* Stats bar */}
            <div className="flex items-center gap-8 pt-8 border-t border-border animate-slide-up" style={{ animationDelay: "0.3s" }}>
              {[
                { value: "10K+", label: "Datasets Processed" },
                { value: "98%", label: "Accuracy Rate" },
                { value: "5 min", label: "Avg. Processing" },
              ].map((stat) => (
                <div key={stat.label} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary" />
                  <span className="text-sm">
                    <span className="font-bold text-foreground">{stat.value}</span>{" "}
                    <span className="text-muted-foreground">{stat.label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column — Dashboard Preview Card */}
          <div className="hidden lg:block animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="relative">
              {/* Floating anomaly badge */}
              <div className="absolute -top-3 -right-3 z-20 bg-primary text-primary-foreground px-4 py-2 rounded-xl text-sm font-semibold shadow-lg">
                <div className="text-[10px] opacity-80">Anomaly Detected</div>
                <div className="flex items-center gap-1">+23% Revenue Spike <TrendingUp className="w-3.5 h-3.5" /></div>
              </div>

              {/* Main card */}
              <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-lg">
                {/* Header */}
                <div className="bg-primary/5 dark:bg-primary/10 p-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-card border border-border text-xs font-medium text-foreground mb-4">
                    <Sparkles className="w-3 h-3 text-primary" />
                    LIVE ANALYSIS
                  </div>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Total Revenue Analysed</p>
                  <p className="text-3xl font-bold text-foreground">$1,876,580</p>
                  <p className="text-xs text-muted-foreground mt-1">Last sync: March 06, 2026 · Q1 Dataset</p>
                </div>

                {/* Mini bar chart */}
                <div className="px-6 py-4 flex items-end gap-2 h-20">
                  {[30, 40, 50, 55, 65, 80].map((h, i) => (
                    <div
                      key={i}
                      className="flex-1 rounded-sm bg-primary/20"
                      style={{ height: `${h}%` }}
                    >
                      <div className="w-full rounded-sm bg-primary" style={{ height: `${50 + i * 10}%` }} />
                    </div>
                  ))}
                </div>

                {/* Info rows */}
                <div className="px-6 pb-2">
                  <div className="flex items-center justify-between py-3 border-t border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                        <BarChart3 className="w-4 h-4 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Top Revenue Region</p>
                        <p className="text-xs text-muted-foreground">North America · 48% of total</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded">+12%</span>
                  </div>

                  <div className="flex items-center justify-between py-3 border-t border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-orange-500/10 flex items-center justify-center">
                        <AlertTriangle className="w-4 h-4 text-orange-500" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">Missing Values Detected</p>
                        <p className="text-xs text-muted-foreground">3 columns · Auto-filled by AI</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-red-500 bg-red-500/10 px-2 py-1 rounded">Fixed</span>
                  </div>
                </div>

                {/* Bottom CTA */}
                <div className="p-4">
                  <button className="w-full py-3 rounded-xl bg-foreground text-background text-sm font-medium flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                    <Clock className="w-4 h-4" />
                    Open Full Dashboard →
                  </button>
                </div>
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
