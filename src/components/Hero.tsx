import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Upload, Play } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";
import { useTheme } from "@/hooks/useTheme";

const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);
  const { theme } = useTheme();
  const isLight = theme === "light";

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8 animate-fade-in"
            style={{
              background: isLight ? "rgba(26,111,244,0.06)" : "rgba(26,111,244,0.08)",
              border: "1px solid rgba(59,142,248,0.3)",
              boxShadow: isLight ? "none" : "0 0 20px rgba(26,111,244,0.1)",
            }}
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium" style={{ color: isLight ? "#1a6ff4" : "#4da6ff" }}>AI-Powered Data Analytics</span>
          </div>

          {/* Brand Quote */}
          <p
            className="text-sm md:text-base uppercase tracking-[0.3em] font-medium text-muted-foreground mb-6 animate-fade-in"
            style={{ animationDelay: "0.05s" }}
          >
            Ask. Understand. <span className="text-primary">Decide.</span>
          </p>

          {/* Headline */}
          <h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            <span className="text-foreground">Transform Your Data Into</span>
            <span
              className="block mt-2"
              style={{
                background: "linear-gradient(135deg, #3b8ef8, #06d6f7, #8b5cf6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Actionable Insights
            </span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed"
            style={{ animationDelay: "0.2s" }}
          >
            Upload your data and let our AI agents clean, analyze, and visualize it. Generate Power BI dashboards,
            export PDF reports, and chat with your data in seconds.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <Link to="/data-agent">
              <Button variant="hero" size="xl" className="group w-full sm:w-auto">
                <Upload className="w-5 h-5" />
                Upload Your Data
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button
              variant="glass"
              size="xl"
              onClick={() => setDemoOpen(true)}
            >
              <Play className="w-5 h-5" />
              Watch Demo
            </Button>
          </div>

          {/* Stat cards */}
          <div
            className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16 animate-slide-up"
            style={{ animationDelay: "0.4s" }}
          >
            {[
              { value: "10K+", label: "Datasets Processed" },
              { value: "98%", label: "Accuracy Rate" },
              { value: "5min", label: "Avg. Processing" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="relative rounded-2xl p-6 overflow-hidden group transition-all duration-300 backdrop-blur-xl"
                style={{
                  background: `hsl(var(--glass-card-bg))`,
                  border: `1px solid hsl(var(--glass-card-border))`,
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.boxShadow = isLight
                    ? "0 10px 40px hsl(220 33% 12% / 0.1)"
                    : "0 10px 40px rgba(26,111,244,0.2)";
                  el.style.borderColor = isLight
                    ? "hsl(220 33% 12% / 0.15)"
                    : "rgba(59,142,248,0.4)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget as HTMLDivElement;
                  el.style.boxShadow = "none";
                  el.style.borderColor = "";
                }}
              >
                <div className="relative z-10">
                  <div className="text-3xl md:text-4xl font-bold mb-1 text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust Indicators */}
          <div
            className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-muted-foreground animate-slide-up"
            style={{ animationDelay: "0.45s" }}
          >
            {["Enterprise-grade security", "GDPR compliant", "99.9% uptime SLA"].map((text) => (
              <div key={text} className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#06d6f7", boxShadow: isLight ? "none" : "0 0 8px rgba(6,214,247,0.6)" }}
                />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
};

export default Hero;
