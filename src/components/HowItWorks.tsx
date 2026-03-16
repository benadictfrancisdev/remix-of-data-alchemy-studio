import { memo } from "react";
import { Zap, Settings, MessageSquare, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const features = [
  {
    icon: Zap,
    title: "Instant anomaly detection",
    description: "ML-powered alerts fire the moment metrics deviate from expected patterns.",
  },
  {
    icon: Settings,
    title: "Root cause analysis",
    description: "Follow the causal chain through your data graph automatically.",
  },
  {
    icon: MessageSquare,
    title: "Natural language queries",
    description: "Ask your data anything in plain English. SpaceForge compiles it to optimized SQL.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center max-w-6xl mx-auto">
          {/* Left column */}
          <div>
            <h2 className="text-3xl md:text-5xl font-extrabold text-foreground mb-2 tracking-tight leading-tight">
              Your data,
            </h2>
            <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight mb-6"
              style={{ color: "hsl(190 95% 50%)" }}
            >
              fully alive
            </h2>
            <p className="text-base text-muted-foreground max-w-md mb-10 leading-relaxed">
              SpaceForge doesn't just store and query — it actively watches, learns, and alerts. The platform thinks alongside your team.
            </p>

            {/* Feature list */}
            <div className="space-y-8 mb-10">
              {features.map((f, i) => (
                <div key={i} className="flex gap-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                    <f.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-foreground mb-1">{f.title}</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <div className="flex gap-3">
              <Link to="/auth">
                <Button className="rounded-full px-6 py-3 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 text-sm font-bold tracking-wider uppercase">
                  Explore Platform <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link to="/pricing">
                <Button variant="outline" className="rounded-full px-6 py-3 border-border text-foreground hover:bg-secondary text-sm font-bold tracking-wider uppercase">
                  View Pricing
                </Button>
              </Link>
            </div>
          </div>

          {/* Right column — Live stream visualization */}
          <div className="hidden lg:block">
            <div className="rounded-2xl bg-card border border-border p-6 overflow-hidden">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-mono text-muted-foreground">LIVE · 847ms ago</span>
              </div>
              <span className="inline-block px-3 py-1 rounded-md bg-primary/10 text-primary text-xs font-bold mb-4">2.4B events/sec</span>

              {/* Simulated stream bars */}
              <div className="space-y-3">
                {[
                  { color: "hsl(220 80% 55%)", height: "h-10" },
                  { color: "hsl(190 95% 50%)", height: "h-8" },
                  { color: "hsl(190 90% 60%)", height: "h-6" },
                  { color: "hsl(30 90% 55%)", height: "h-8" },
                  { color: "hsl(270 60% 60%)", height: "h-6" },
                ].map((stream, i) => (
                  <div key={i} className={`${stream.height} rounded-lg w-full relative overflow-hidden`} style={{ background: `${stream.color}20` }}>
                    <div
                      className="absolute inset-y-0 left-0 rounded-lg"
                      style={{
                        width: `${70 + Math.random() * 30}%`,
                        background: `linear-gradient(90deg, ${stream.color}, ${stream.color}80)`,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(HowItWorks);
