import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Upload, Play } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";

const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      <div className="container mx-auto px-6 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full mb-8 animate-fade-in"
            style={{
              background: "hsla(220, 70%, 50%, 0.1)",
              border: "1px solid hsla(220, 70%, 60%, 0.2)",
              backdropFilter: "blur(12px)",
            }}
          >
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">AI-Powered Data Analytics</span>
          </div>

          {/* Headline */}
          <h1
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 animate-slide-up"
            style={{ animationDelay: "0.1s" }}
          >
            <span className="text-white">Transform Your Data Into</span>
            <span
              className="block mt-2"
              style={{
                background: "linear-gradient(135deg, hsl(210, 100%, 70%), hsl(260, 80%, 70%), hsl(200, 90%, 60%))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Actionable Insights
            </span>
          </h1>

          {/* Subheadline */}
          <p
            className="text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed"
            style={{ animationDelay: "0.2s", color: "hsla(215, 30%, 80%, 0.8)" }}
          >
            Upload your data and let our AI agents clean, analyze, and visualize it. Generate Power BI dashboards,
            export PDF reports, and chat with your data in seconds.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <Link to="/data-agent">
              <Button
                size="lg"
                className="group w-full sm:w-auto text-white font-semibold px-8 py-6 text-base rounded-xl border-0"
                style={{
                  background: "linear-gradient(135deg, hsl(212, 85%, 52%), hsl(260, 70%, 55%))",
                  boxShadow: "0 0 30px hsla(212, 85%, 52%, 0.3), 0 4px 15px hsla(0,0%,0%,0.3)",
                }}
              >
                <Upload className="w-5 h-5" />
                Upload Your Data
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Button
              size="lg"
              onClick={() => setDemoOpen(true)}
              className="gap-2 px-8 py-6 text-base rounded-xl text-white"
              style={{
                background: "hsla(220, 40%, 20%, 0.5)",
                border: "1px solid hsla(220, 60%, 50%, 0.2)",
                backdropFilter: "blur(16px)",
              }}
            >
              <Play className="w-5 h-5" />
              Watch Demo
            </Button>
          </div>

          {/* Glassmorphism stat cards */}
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
                className="relative rounded-2xl p-6 overflow-hidden group transition-all duration-500"
                style={{
                  background: "hsla(220, 40%, 15%, 0.35)",
                  border: "1px solid hsla(220, 50%, 40%, 0.15)",
                  backdropFilter: "blur(20px)",
                }}
              >
                {/* Card hover glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 50%, hsla(212, 85%, 52%, 0.08) 0%, transparent 70%)",
                  }}
                />
                <div className="relative z-10">
                  <div
                    className="text-3xl md:text-4xl font-bold mb-1"
                    style={{
                      background: "linear-gradient(135deg, hsl(0, 0%, 100%), hsl(210, 50%, 85%))",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    {stat.value}
                  </div>
                  <div className="text-sm" style={{ color: "hsla(215, 25%, 65%, 0.9)" }}>
                    {stat.label}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Trust Indicators */}
          <div
            className="mt-10 flex flex-wrap justify-center gap-6 text-sm animate-slide-up"
            style={{ animationDelay: "0.45s", color: "hsla(215, 20%, 60%, 0.8)" }}
          >
            {["Enterprise-grade security", "GDPR compliant", "99.9% uptime SLA"].map((text) => (
              <div key={text} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full" style={{ background: "hsl(160, 84%, 39%)", boxShadow: "0 0 6px hsla(160, 84%, 39%, 0.5)" }} />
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
