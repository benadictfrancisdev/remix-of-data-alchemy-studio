import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";

const stats = [
  { value: "2.4B+", label: "EVENTS/SEC PROCESSED" },
  { value: "0.3ms", label: "AVERAGE LATENCY" },
  { value: "99.99%", label: "UPTIME SLA" },
  { value: "850+", label: "ENTERPRISE CLIENTS" },
];

const AnimatedCounter = ({ target, suffix = "" }: { target: string; suffix?: string }) => {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    // Simple number flicker animation
    const numMatch = target.match(/([\d.]+)/);
    if (!numMatch) return;
    const finalNum = parseFloat(numMatch[1]);
    const prefix = target.slice(0, target.indexOf(numMatch[1]));
    const postfix = target.slice(target.indexOf(numMatch[1]) + numMatch[1].length);
    let frame = 0;
    const totalFrames = 30;
    const interval = setInterval(() => {
      frame++;
      if (frame >= totalFrames) {
        setDisplay(target);
        clearInterval(interval);
        return;
      }
      const progress = frame / totalFrames;
      const current = (finalNum * progress).toFixed(numMatch[1].includes(".") ? 1 : 0);
      setDisplay(`${prefix}${current}${postfix}`);
    }, 40);
    return () => clearInterval(interval);
  }, [target]);

  return <span>{display}{suffix}</span>;
};

const Hero = () => {
  const [demoOpen, setDemoOpen] = useState(false);

  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-20 pb-10 overflow-hidden">
      <div className="container mx-auto px-6 relative z-10 text-center">
        {/* Headline */}
        <h1 className="text-5xl md:text-6xl lg:text-[5.5rem] font-extrabold text-foreground mb-8 animate-slide-up leading-[1.05] tracking-tight">
          Data that moves{" "}
          <br className="hidden md:block" />
          <span className="gradient-text">
            at the speed of light
          </span>
        </h1>

        {/* Sub */}
        <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up leading-relaxed" style={{ animationDelay: "0.1s" }}>
          SpaceForge transforms raw data into orbital-grade intelligence. Real-time streams, predictive AI, and zero-latency dashboards — built for teams that refuse to wait.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16 animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <Link to="/auth">
            <Button className="rounded-full px-8 py-3.5 gap-2 bg-primary text-primary-foreground hover:bg-primary/90 whitespace-nowrap text-sm font-bold tracking-wider uppercase btn-shimmer">
              Launch Platform <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Button
            variant="outline"
            className="rounded-full px-8 py-3.5 gap-2 border-border text-foreground hover:bg-secondary whitespace-nowrap text-sm font-bold tracking-wider uppercase"
            onClick={() => setDemoOpen(true)}
          >
            <Play className="w-4 h-4" /> Watch Demo
          </Button>
          <Link to="/docs">
            <Button variant="outline" className="rounded-full px-8 py-3.5 gap-2 border-primary/30 text-primary hover:bg-primary/10 whitespace-nowrap text-sm font-bold tracking-wider uppercase">
              View Docs
            </Button>
          </Link>
        </div>

        {/* Planet / globe visual */}
        <div className="relative w-full max-w-3xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <div className="w-full h-[200px] rounded-t-full" style={{
            background: "radial-gradient(ellipse at 50% 100%, hsl(210 80% 30% / 0.3) 0%, hsl(220 70% 20% / 0.1) 50%, transparent 70%)",
          }} />
          {/* Animated glow line */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[2px]" style={{
            background: "linear-gradient(90deg, transparent, hsl(var(--primary) / 0.6), hsl(var(--primary)), hsl(var(--primary) / 0.6), transparent)",
            boxShadow: "0 0 20px hsl(var(--primary) / 0.4), 0 0 60px hsl(var(--primary) / 0.2)",
            animation: "glow-pulse 2s ease-in-out infinite",
          }} />
        </div>

        {/* Stats Bar with animated counters */}
        <div className="max-w-4xl mx-auto rounded-2xl border border-border bg-card/80 backdrop-blur-sm p-6 animate-slide-up" style={{ animationDelay: "0.35s" }}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-primary mb-1">
                  <AnimatedCounter target={stat.value} />
                </p>
                <p className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust Badge */}
        <div className="flex items-center justify-center gap-2.5 mt-8 animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <ShieldCheck className="w-4 h-4 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-primary">SOC2 & GDPR compliant.</span>{" "}
            End-to-end encryption on every byte.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes glow-pulse {
          0%, 100% { opacity: 0.7; }
          50% { opacity: 1; }
        }
      `}</style>
      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
};

export default Hero;
