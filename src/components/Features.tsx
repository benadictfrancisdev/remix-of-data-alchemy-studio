import { memo } from "react";
import { ArrowRight, Wallet, TrendingUp, Users, AlertTriangle, Activity, Bell } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    icon: Wallet,
    label: "CASH FLOW PREDICTION",
    title: "Know your runway",
    highlight: "before the crunch",
    description: "Continuously projects cash position 30/60/90 days out. Get alerted the moment your runway turns risky — not after.",
    cta: { text: "See Your Runway", href: "/decisions" },
  },
  {
    icon: TrendingUp,
    label: "PROFIT FORECASTING",
    title: "Forecast revenue & profit",
    highlight: "with confidence bands",
    description: "AI models trained on your Tally / Zoho / Vyapar data predict next month's revenue and profit — and flag the exact cause of any drift.",
  },
  {
    icon: Users,
    label: "CHURN RISK",
    title: "Spot at-risk customers",
    highlight: "before they leave",
    description: "Scores every customer for late-payment and churn risk. Tells you which 10 to call this week to protect ₹X lakh of revenue.",
  },
  {
    icon: AlertTriangle,
    label: "EXPENSE ANOMALIES",
    title: "Catch expense leaks",
    highlight: "the day they happen",
    description: "Detects vendor overcharges, duplicate payments and category drift across your books — before they compound.",
  },
  {
    icon: Activity,
    label: "FORGE SCORE",
    title: "Business health score",
    highlight: "0–100, updated daily",
    description: "A single Forge Score tracks the health of your business — cash, profit, customers, expenses — with the top 3 actions to improve it.",
  },
  {
    icon: Bell,
    label: "ACT NOW",
    title: "Send reminders, adjust pricing",
    highlight: "in one click",
    description: "Don't just see the insight — act on it. Trigger payment reminders, pricing nudges and expense controls directly from the feed.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        <div className="text-center mb-14">
          <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold tracking-widest uppercase mb-4">
            Decisions, not dashboards
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground">
            Six things your AI CFO does <span className="text-primary">every single day</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div
              key={f.label}
              className="rounded-2xl bg-card border border-border p-7 hover:border-primary/40 transition-all group"
            >
              <div className="flex items-center gap-2 mb-4">
                <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                  <f.icon className="w-4.5 h-4.5 text-primary" />
                </div>
                <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{f.label}</span>
              </div>
              <h3 className="text-xl font-bold text-foreground leading-tight">{f.title}</h3>
              <p className="text-xl font-bold text-primary leading-tight">{f.highlight}</p>
              <p className="text-sm text-muted-foreground mt-3 leading-relaxed">{f.description}</p>
              {f.cta && (
                <Link
                  to={f.cta.href}
                  className="inline-flex items-center gap-2 mt-5 text-xs font-bold text-primary uppercase tracking-wider hover:gap-3 transition-all"
                >
                  {f.cta.text} <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Features);
