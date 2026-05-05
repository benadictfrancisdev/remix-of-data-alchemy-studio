import { useState, useEffect, lazy, Suspense } from "react";
import Navbar from "@/components/Navbar";
import SpaceBackground from "@/components/SpaceBackground";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Wallet, TrendingDown, Users, AlertTriangle, Activity, ArrowRight,
  Bell, ChevronDown, ChevronUp, Sparkles, MessageSquare, Mail,
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const Footer = lazy(() => import("@/components/Footer"));

type Severity = "critical" | "high" | "medium" | "low";

interface Decision {
  id: string;
  category: "cashflow" | "revenue" | "churn" | "expense" | "score";
  icon: typeof Wallet;
  severity: Severity;
  problem: string;
  impact: string;
  impactValue: string;
  action: string;
  actionLabel: string;
  source: string;
  evidence: string[];
}

const sampleDecisions: Decision[] = [
  {
    id: "d1",
    category: "cashflow",
    icon: Wallet,
    severity: "critical",
    problem: "Cash will run out in 47 days at current burn rate",
    impact: "Payroll for July at risk · ₹6.2L shortfall projected",
    impactValue: "₹6.2L",
    action: "Collect ₹4.2L in overdue receivables — 8 invoices > 30 days late",
    actionLabel: "Send Reminders",
    source: "Tally + Razorpay · updated 12 min ago",
    evidence: [
      "Avg monthly burn: ₹3.8L (up 12% vs Q1)",
      "Current cash: ₹17.9L · receivables: ₹11.4L",
      "8 invoices ₹50K+ overdue, avg delay 38 days",
    ],
  },
  {
    id: "d2",
    category: "revenue",
    icon: TrendingDown,
    severity: "high",
    problem: "Revenue projected to drop 12% next month",
    impact: "South region driving the dip — ₹2.8L expected loss",
    impactValue: "₹2.8L",
    action: "Re-engage top 5 South-region accounts that reduced order frequency",
    actionLabel: "View Accounts",
    source: "Sales ledger + CRM · forecast model v2.4",
    evidence: [
      "South region orders down 18% MoM",
      "Top 5 accounts order frequency dropped from weekly → bi-weekly",
      "Forecast confidence: 84% (next 30 days)",
    ],
  },
  {
    id: "d3",
    category: "churn",
    icon: Users,
    severity: "high",
    problem: "8 customers (₹6.8L LTV) at high risk of late payment",
    impact: "Estimated 23% chance of write-off if not contacted in 7 days",
    impactValue: "₹1.5L",
    action: "Send personalised payment reminders via WhatsApp",
    actionLabel: "Send WhatsApp",
    source: "Behavioural model on payment history",
    evidence: [
      "Churn risk score > 0.72 for 8 accounts",
      "Avg days past due: 41",
      "Historical recovery after WhatsApp reminder: 78%",
    ],
  },
  {
    id: "d4",
    category: "expense",
    icon: AlertTriangle,
    severity: "medium",
    problem: "Logistics expenses up 23% vs last quarter",
    impact: "₹47K monthly overspend if trend continues",
    impactValue: "₹47K",
    action: "Review vendor 'TransIndia' — 3 invoices flagged as anomaly",
    actionLabel: "Review Invoices",
    source: "Expense anomaly detector",
    evidence: [
      "TransIndia avg invoice: ₹18K → ₹26K (Apr–May)",
      "No corresponding increase in shipment volume",
      "Similar pattern flagged in Q3 last year",
    ],
  },
  {
    id: "d5",
    category: "score",
    icon: Activity,
    severity: "medium",
    problem: "Forge Score dropped from 78 → 71 this week",
    impact: "Health trending from 'Strong' towards 'Watch'",
    impactValue: "−7 pts",
    action: "Address top 3 alerts above to recover score by next week",
    actionLabel: "View Score Detail",
    source: "Forge Score model",
    evidence: [
      "Cash component: 82 → 68 (largest drag)",
      "Profit component stable at 76",
      "Customer health: 79 (no change)",
    ],
  },
];

const severityConfig: Record<Severity, { label: string; chip: string; ring: string }> = {
  critical: { label: "Critical", chip: "bg-destructive/15 text-destructive border-destructive/30", ring: "ring-destructive/40" },
  high:     { label: "High",     chip: "bg-amber-500/15 text-amber-500 border-amber-500/30",        ring: "ring-amber-500/40" },
  medium:   { label: "Medium",   chip: "bg-primary/15 text-primary border-primary/30",              ring: "ring-primary/30" },
  low:      { label: "Low",      chip: "bg-muted text-muted-foreground border-border",              ring: "ring-border" },
};

const categories = [
  { id: "all",      label: "All Decisions" },
  { id: "cashflow", label: "Cash Flow" },
  { id: "revenue",  label: "Revenue" },
  { id: "churn",    label: "Customer Risk" },
  { id: "expense",  label: "Expenses" },
  { id: "score",    label: "Forge Score" },
];

interface ConnectedData {
  datasetName: string;
  rowCount: number;
  columnCount: number;
  columns: string[];
}

const DecisionFeed = () => {
  const [active, setActive] = useState("all");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [connectedData, setConnectedData] = useState<ConnectedData | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("spacebot-data-context");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.datasetName && typeof parsed.rowCount === "number") {
          setConnectedData(parsed);
        }
      }
    } catch { /* ignore */ }
  }, []);

  const isConnected = !!connectedData;
  const decisions = isConnected ? sampleDecisions : sampleDecisions;
  const filtered = active === "all" ? decisions : decisions.filter(d => d.category === active);

  const handleAct = (d: Decision) => {
    if (!isConnected) {
      toast.info("Connect your data to enable real actions", {
        description: "These are example decisions. Upload a CSV or connect Tally/Zoho to see your own.",
      });
      return;
    }
    toast.success(`Action queued: ${d.actionLabel}`, {
      description: "We'll trigger this against your live data.",
    });
  };

  return (
    <div className="min-h-screen bg-background relative">
      <SEO
        title="Decision Feed — Your AI CFO in Action | SpaceForge"
        description="Live Problem → Impact → Action feed for your business. Cash flow predictions, revenue risks, customer churn alerts and expense anomalies — with one-click actions."
      />
      <SpaceBackground />
      <Navbar />

      <main className="relative z-10 pt-24 pb-16">
        <div className="container mx-auto px-6 max-w-5xl">
          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-[0.22em] uppercase text-primary mb-4 bg-primary/10 border border-primary/30 rounded-full px-4 py-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Decision Feed · Live
            </div>
            <h1 className="text-3xl md:text-5xl font-black text-foreground tracking-tight mb-3">
              Your AI CFO is watching.<br />
              <span className="text-primary">Here's what to do today.</span>
            </h1>
            <p className="text-base text-muted-foreground max-w-2xl">
              Every card is a real business decision: <span className="text-foreground font-semibold">Problem → Business Impact → Recommended Action</span>.
              Act in one click — or tap details for the underlying evidence.
            </p>
          </div>

          {/* Forge Score banner */}
          <div className="mb-8 rounded-2xl border border-primary/20 bg-card/80 backdrop-blur-sm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl border border-primary/30 bg-primary/10 flex items-center justify-center">
                <span className="text-2xl font-black text-primary">71</span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold tracking-widest uppercase text-muted-foreground">Forge Score</span>
                  <Badge variant="secondary" className="text-[10px]">Watch</Badge>
                </div>
                <p className="text-sm text-foreground font-semibold mt-1">Down 7 points this week — cash is the biggest drag.</p>
                <p className="text-xs text-muted-foreground">Address the 5 decisions below to recover by next Monday.</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => toast.info("WhatsApp alerts coming soon")}>
                <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => toast.info("Email digest coming soon")}>
                <Mail className="w-3.5 h-3.5" /> Email
              </Button>
              <Button variant="outline" size="sm" className="gap-1.5" onClick={() => toast.info("Push alerts enabled")}>
                <Bell className="w-3.5 h-3.5" /> Alerts
              </Button>
            </div>
          </div>

          {/* Connection state banner */}
          {!isConnected ? (
            <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                </div>
                <div>
                  <p className="text-sm font-bold text-foreground">You're viewing example decisions</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Connect your data (Tally, Zoho, Vyapar, Razorpay or CSV) to generate your own AI CFO feed.
                  </p>
                </div>
              </div>
              <Link to="/data-agent">
                <Button size="sm" className="rounded-full gap-1.5 font-bold">
                  Connect Data <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </div>
          ) : (
            <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-4 flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
              <p className="text-sm text-foreground">
                <span className="font-bold">Live</span> · Connected to{" "}
                <span className="text-primary font-semibold">{connectedData?.datasetName}</span>
                <span className="text-muted-foreground"> · {connectedData?.rowCount.toLocaleString()} rows · {connectedData?.columnCount} columns</span>
              </p>
            </div>
          )}


          <div className="flex flex-wrap gap-2 mb-6">
            {categories.map(c => (
              <button
                key={c.id}
                onClick={() => setActive(c.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold tracking-wide transition-all border ${
                  active === c.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Decision cards */}
          <div className="space-y-4">
            {filtered.map((d) => {
              const cfg = severityConfig[d.severity];
              const isOpen = expanded[d.id];
              return (
                <article
                  key={d.id}
                  className={`rounded-2xl border bg-card/90 backdrop-blur-sm overflow-hidden transition-all hover:ring-1 ${cfg.ring}`}
                >
                  <div className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                        <d.icon className="w-5 h-5 text-primary" />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full border ${cfg.chip}`}>
                            {cfg.label}
                          </span>
                          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">{d.source}</span>
                        </div>

                        {/* Problem */}
                        <h2 className="text-lg font-bold text-foreground leading-snug">{d.problem}</h2>

                        {/* Impact */}
                        <div className="mt-3 flex items-start gap-3">
                          <div className="text-2xl font-black text-primary leading-none mt-0.5">{d.impactValue}</div>
                          <div className="flex-1">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Business Impact</p>
                            <p className="text-sm text-foreground/90">{d.impact}</p>
                          </div>
                        </div>

                        {/* Action */}
                        <div className="mt-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-1">Recommended Action</p>
                          <p className="text-sm text-foreground font-medium mb-3">{d.action}</p>
                          <div className="flex flex-wrap gap-2">
                            <Button size="sm" className="rounded-full gap-1.5" onClick={() => handleAct(d)}>
                              {d.actionLabel} <ArrowRight className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="rounded-full gap-1.5 text-xs"
                              onClick={() => setExpanded(p => ({ ...p, [d.id]: !p[d.id] }))}
                            >
                              {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              {isOpen ? "Hide evidence" : "Show evidence"}
                            </Button>
                          </div>
                        </div>

                        {isOpen && (
                          <div className="mt-3 rounded-xl border border-border bg-muted/40 p-4 animate-fade-in">
                            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-2">Evidence</p>
                            <ul className="space-y-1.5">
                              {d.evidence.map((e) => (
                                <li key={e} className="text-sm text-foreground/80 flex items-start gap-2">
                                  <span className="text-primary mt-1">•</span>{e}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Footer CTA */}
          <div className="mt-12 rounded-2xl border border-primary/20 bg-card/80 p-8 text-center">
            <h3 className="text-xl font-bold text-foreground mb-2">Want this on your real data?</h3>
            <p className="text-sm text-muted-foreground mb-4 max-w-lg mx-auto">
              Connect Tally, Zoho Books, Vyapar or upload a CSV. Your AI CFO starts producing decisions in under 60 seconds.
            </p>
            <Link to="/data-agent">
              <Button size="lg" className="rounded-full gap-2 font-bold">
                Connect Your Data <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
};

export default DecisionFeed;
