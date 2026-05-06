import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, AlertTriangle, TrendingDown, Wallet, Clock, Brain, Sparkles, Activity } from "lucide-react";
import { Link } from "react-router-dom";
import DemoModal from "./DemoModal";

const decisions = [
  { icon: Wallet,        text: "Cash will run out in 47 days at current burn — collect ₹4.2L in overdues now.", color: "text-rose-400",   bg: "bg-rose-500/10",   border: "border-rose-500/20" },
  { icon: TrendingDown,  text: "Revenue projected to drop 12% next month — South region driving the dip.",      color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20" },
  { icon: AlertTriangle, text: "8 customers (₹6.8L) at high risk of late payment — send reminders today.",      color: "text-cyan-400",   bg: "bg-cyan-500/10",   border: "border-cyan-500/20" },
  { icon: Clock,         text: "Vendor expense up 23% vs last quarter — anomaly in logistics category.",        color: "text-rose-400",   bg: "bg-rose-500/10",   border: "border-rose-500/20" },
];

const stats = [
  { value: "47d",   label: "Cash runway alert" },
  { value: "₹10L+", label: "Avg leakage caught" },
  { value: "Tally", label: "Zoho • Vyapar" },
  { value: "Free",  label: "To start" },
];

export default function Hero() {
  const [demoOpen, setDemoOpen]     = useState(false);
  const [visibleIdx, setVisibleIdx] = useState(-1);
  const [typing, setTyping]         = useState(false);

  useEffect(() => {
    const timers = decisions.map((_, i) => setTimeout(() => setVisibleIdx(i), 800 + i * 280));
    return () => timers.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTyping(p => !p), 900);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center pt-28 sm:pt-24 pb-16 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-20 items-center max-w-6xl mx-auto">

          <div className="text-left">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-[11px] font-medium tracking-[0.24em] uppercase text-muted-foreground mb-7 animate-fade-in">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Decision Operating System · Indian SMBs
            </div>

            <h1 className="text-[2.5rem] sm:text-6xl md:text-7xl lg:text-[5rem] font-medium text-foreground mb-8 animate-slide-up leading-[0.98] tracking-[-0.045em]">
              The AI CFO that
              <br />
              <span className="italic font-light text-foreground/55">decides with you.</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 animate-slide-up leading-[1.55] max-w-xl font-light" style={{ animationDelay: "0.1s" }}>
              See cash flow, profit and risk <span className="text-foreground">before they happen</span> — with the next action attached to every insight.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link to="/decisions" className="w-full sm:w-auto">
                <Button
                  className="w-full sm:w-auto rounded-full px-7 py-3.5 min-h-[48px] gap-2 text-sm font-medium tracking-wide bg-primary text-primary-foreground hover:bg-primary/90 transition-all border-0"
                >
                  See your decisions <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <button
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-2 px-2"
                onClick={() => setDemoOpen(true)}
              >
                <Play className="w-3.5 h-3.5" /> Watch 2-min demo
              </button>
            </div>

            <div className="flex items-center gap-6 text-[11px] text-muted-foreground/80 font-medium tracking-wide animate-fade-in" style={{ animationDelay: "0.4s" }}>
              <span>Tally</span><span className="opacity-30">·</span>
              <span>Zoho Books</span><span className="opacity-30">·</span>
              <span>Vyapar</span><span className="opacity-30">·</span>
              <span>Razorpay</span>
            </div>
          </div>

          <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="relative rounded-2xl border border-border bg-card overflow-hidden">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-border/70">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary live-pulse" />
                  <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
                    Decision Feed
                  </span>
                </div>
                <span className="text-[10px] tracking-wider uppercase text-muted-foreground/70">Today</span>
              </div>

              <ol className="divide-y divide-border/60">
                {decisions.map((d, i) => (
                  <li
                    key={i}
                    className={`flex gap-4 px-5 py-4 transition-all duration-500 ${
                      i <= visibleIdx ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
                    }`}
                    style={{ transitionDelay: `${i * 80}ms` }}
                  >
                    <span className="text-[10px] tracking-widest text-muted-foreground/60 mt-1 tabular-nums w-6">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] leading-relaxed text-foreground">{d.text}</p>
                    </div>
                    <d.icon className="w-3.5 h-3.5 text-muted-foreground/60 mt-1 shrink-0" />
                  </li>
                ))}
              </ol>

              <Link
                to="/decisions"
                className="flex items-center justify-between px-5 py-3.5 border-t border-border/70 text-[11px] font-medium text-muted-foreground hover:text-foreground transition-colors group"
              >
                <span className="tracking-wide">4 decisions · updated just now</span>
                <span className="inline-flex items-center gap-1 text-foreground">
                  Open feed <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
}
