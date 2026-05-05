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
    <section className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center pt-24 sm:pt-20 pb-12 overflow-hidden">
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{ background: "radial-gradient(ellipse 70% 55% at 50% 45%, hsl(42 78% 58% / 0.08) 0%, transparent 70%)" }}
      />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-center max-w-6xl mx-auto">

          <div className="text-left">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.18em] sm:tracking-[0.22em] uppercase text-primary mb-4 sm:mb-5 animate-fade-in bg-primary/10 border border-primary/30 rounded-full px-3 sm:px-4 py-1.5">
              <Brain className="w-3.5 h-3.5" />
              AI CFO · Built for Indian SMBs
            </div>

            <h1 className="text-[2rem] sm:text-4xl md:text-5xl lg:text-[3.5rem] font-black text-foreground mb-5 sm:mb-6 animate-slide-up leading-[1.05] tracking-tight">
              Your AI CFO for{" "}
              <span
                style={{
                  background: "linear-gradient(135deg, hsl(48 90% 70%) 0%, hsl(42 78% 58%) 50%, hsl(36 70% 45%) 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                smarter business<br />decisions.
              </span>
            </h1>

            <p className="text-base md:text-lg text-muted-foreground mb-8 animate-slide-up leading-relaxed max-w-lg" style={{ animationDelay: "0.1s" }}>
              Know your cash flow, risks and profit — <span className="text-foreground font-semibold">before they happen.</span>{" "}
              Built for businesses on Tally, Zoho Books, Vyapar and Razorpay.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-start gap-3 mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <Link to="/decisions" className="w-full sm:w-auto">
                <Button
                  className="w-full sm:w-auto rounded-full px-6 sm:px-8 py-3.5 min-h-[48px] gap-2 text-sm font-black tracking-widest uppercase shadow-lg shadow-primary/25 transition-all duration-300 hover:scale-[1.02] hover:shadow-primary/40 bg-primary text-primary-foreground hover:bg-primary/90 border-0"
                >
                  See Your Business Future <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Button
                variant="outline"
                className="w-full sm:w-auto rounded-full px-6 sm:px-8 py-3.5 min-h-[48px] gap-2 border-border text-muted-foreground hover:bg-muted hover:border-primary/40 text-sm font-bold tracking-widest uppercase transition-all duration-300"
                onClick={() => setDemoOpen(true)}
              >
                <Play className="w-4 h-4" /> Watch 2-min Demo
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] sm:text-xs text-muted-foreground animate-slide-up mb-8 sm:mb-10" style={{ animationDelay: "0.25s" }}>
              <span className="font-bold text-foreground">Connect</span>
              <span className="text-muted-foreground/50">→</span>
              <span className="font-bold text-foreground">Predict</span>
              <span className="text-muted-foreground/50">→</span>
              <span className="font-bold text-primary">Act</span>
              <span className="ml-1 text-muted-foreground/50 flex items-center gap-1">
                · Real-time
                <span className={`inline-block w-1.5 h-3.5 bg-primary rounded-sm ml-1 transition-opacity ${typing ? "opacity-100" : "opacity-0"}`} />
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 animate-fade-in" style={{ animationDelay: "0.5s" }}>
              {stats.map(s => (
                <div key={s.label} className="text-center px-2 py-2.5 rounded-xl border border-border/50 bg-card/40 backdrop-blur-sm">
                  <div className="text-base sm:text-lg font-black text-primary">{s.value}</div>
                  <div className="text-[10px] text-muted-foreground font-medium leading-tight mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
            <div className="relative">
              <div
                className="absolute -inset-3 rounded-3xl opacity-30 blur-2xl pointer-events-none"
                style={{ background: "radial-gradient(ellipse, hsl(42 78% 58%) 0%, hsl(36 70% 45%) 60%, transparent 100%)" }}
              />

              <div className="relative rounded-2xl p-4 sm:p-6 border bg-card/90 border-primary/20 backdrop-blur-xl shadow-2xl">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-primary live-pulse" />
                    <span className="text-[11px] font-bold tracking-[0.18em] uppercase text-muted-foreground">
                      Decision Feed — Live
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-primary font-bold bg-primary/10 border border-primary/30 rounded-full px-2.5 py-1">
                    <Activity className="w-3 h-3" /> CFO Active
                  </div>
                </div>

                <div className="space-y-2.5">
                  {decisions.map((d, i) => (
                    <div
                      key={i}
                      className={`flex items-center gap-3 px-3.5 py-3 rounded-xl border transition-all duration-500 ${
                        i <= visibleIdx ? `opacity-100 translate-x-0 ${d.bg} ${d.border}` : "opacity-0 translate-x-4"
                      }`}
                      style={{ transitionDelay: `${i * 60}ms` }}
                    >
                      <div className={`w-8 h-8 rounded-lg ${d.bg} border ${d.border} flex items-center justify-center shrink-0`}>
                        <d.icon className={`w-4 h-4 ${d.color}`} />
                      </div>
                      <p className="text-sm font-medium text-foreground">{d.text}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-border/50 flex items-center justify-between">
                  <span className="text-[10px] font-bold tracking-widest uppercase text-muted-foreground flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-primary/70" />
                    4 decisions · updated just now
                  </span>
                  <Link
                    to="/decisions"
                    className="text-xs font-bold text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
                  >
                    Open Decision Feed <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[11px] text-muted-foreground font-medium">
              {["🔒 Privacy-first","⚡ No spreadsheets","🇮🇳 Tally · Zoho · Vyapar","🆓 Free to start"].map(b => (
                <span key={b} className="px-3 py-1.5 rounded-full bg-muted/60 border border-border/40">{b}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <DemoModal open={demoOpen} onOpenChange={setDemoOpen} />
    </section>
  );
}
