import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Upload, Play } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";
import globeRise from "@/assets/globe-rise.png";

const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Globe Rising Background */}
      <div className="absolute inset-0 flex items-end justify-center pointer-events-none z-0">
        <div
          className="relative w-[600px] h-[600px] md:w-[800px] md:h-[800px] lg:w-[1000px] lg:h-[1000px]"
          style={{
            animation: "globeRise 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards",
            opacity: 0,
            transform: "translateY(40%)",
          }}
        >
          {/* Outer glow halo */}
          <div
            className="absolute inset-0 rounded-full"
            style={{
              background: "radial-gradient(circle, hsl(215 90% 80% / 0.15) 0%, hsl(215 90% 60% / 0.05) 40%, transparent 65%)",
              transform: "scale(1.4)",
              filter: "blur(40px)",
              animation: "glowPulse 4s ease-in-out infinite",
            }}
          />
          {/* Globe image */}
          <img
            src={globeRise}
            alt=""
            className="w-full h-full object-contain relative z-10"
            style={{
              filter: "drop-shadow(0 0 60px hsl(215 90% 70% / 0.4)) drop-shadow(0 0 120px hsl(215 90% 55% / 0.2))",
              maskImage: "linear-gradient(to top, black 30%, black 60%, transparent 95%)",
              WebkitMaskImage: "linear-gradient(to top, black 30%, black 60%, transparent 95%)",
            }}
          />
          {/* Light rays from bottom */}
          <div
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[120%] h-[60%]"
            style={{
              background: "conic-gradient(from 180deg at 50% 100%, transparent 30%, hsl(215 90% 80% / 0.06) 40%, transparent 45%, hsl(215 90% 80% / 0.04) 50%, transparent 55%, hsl(215 90% 80% / 0.06) 60%, transparent 70%)",
              filter: "blur(8px)",
            }}
          />
        </div>
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8 animate-fade-in border border-primary/20 backdrop-blur-xl"
            style={{
              background: "linear-gradient(135deg, hsl(215 90% 55% / 0.1) 0%, hsl(250 80% 60% / 0.08) 100%)",
              boxShadow: "0 0 20px hsl(215 90% 55% / 0.1)",
            }}
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Data Analytics</span>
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
                background: "linear-gradient(135deg, hsl(215, 90%, 65%), hsl(250, 80%, 70%), hsl(200, 90%, 60%))",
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
                className="relative rounded-2xl p-6 overflow-hidden group transition-all duration-300 bg-card/60 border border-border/50 backdrop-blur-xl hover:border-primary/30"
                style={{ boxShadow: "var(--shadow-card)" }}
              >
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background: "radial-gradient(circle at 50% 50%, hsl(215 90% 55% / 0.08) 0%, transparent 70%)",
                  }}
                />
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
                  style={{ background: "hsl(160, 84%, 39%)", boxShadow: "0 0 8px hsl(160, 84%, 39% / 0.6)" }}
                />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Globe animations */}
      <style>{`
        @keyframes globeRise {
          0% {
            opacity: 0;
            transform: translateY(60%);
          }
          40% {
            opacity: 0.6;
          }
          100% {
            opacity: 1;
            transform: translateY(20%);
          }
        }
        @keyframes glowPulse {
          0%, 100% {
            opacity: 0.7;
            transform: scale(1.4);
          }
          50% {
            opacity: 1;
            transform: scale(1.5);
          }
        }
      `}</style>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
};

export default Hero;
