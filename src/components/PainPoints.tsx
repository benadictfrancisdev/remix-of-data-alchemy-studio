import { memo } from "react";
import { AlertCircle, CheckCircle2, Sparkles, Zap, Wallet, TrendingDown, Users } from "lucide-react";

const painPoints = [
  {
    tag: "Pain Point 1",
    icon: Wallet,
    title: "You only know cash flow problems after they hit",
    blurb: "Most owners discover a cash crunch when a vendor bounces or payroll slips — by then it's too late to course-correct.",
    suffer: [
      "No clear view of cash 30, 60, 90 days out",
      "Unpaid invoices invisible until follow-up day",
      "Burn rate hidden inside Tally / Excel exports",
    ],
    fixIcon: Sparkles,
    fixTitle: "SpaceForge predicts your runway in real-time",
    fixCopy: "Continuously projects cash position, flags shortfalls weeks early, and tells you exactly which receivables to chase first.",
    fixes: [
      "Live cash runway with confidence bands",
      "Auto-ranked overdue invoices by recovery probability",
      "Burn alerts the moment trend turns negative",
    ],
  },
  {
    tag: "Pain Point 2",
    icon: TrendingDown,
    title: "Revenue dips surprise you — every single quarter",
    blurb: "Dashboards show what already happened. By the time the chart turns red, you've lost a month of recovery time.",
    suffer: [
      "No early warning before customers stop buying",
      "Can't tell which segment / product is the real cause",
      "Forecasts are gut feel, not models",
    ],
    fixIcon: Zap,
    fixTitle: "AI forecasts revenue & flags risks before they show up",
    fixCopy: "Forge Score detects revenue drift, identifies the exact root cause (segment, product, region), and recommends the action.",
    fixes: [
      "Profit & revenue forecast for next 30/60/90 days",
      "Customer churn risk scoring before they leave",
      "Expense anomaly detection across vendors & categories",
    ],
  },
  {
    tag: "Pain Point 3",
    icon: Users,
    title: "Charts everywhere — but no clear next step",
    blurb: "Generic BI tools dump 40 charts on you. None of them tell you what to actually do tomorrow morning.",
    suffer: [
      "Hours lost interpreting dashboards no one reads",
      "Decisions delayed waiting for the analyst",
      "Zero accountability — insights don't become actions",
    ],
    fixIcon: CheckCircle2,
    fixTitle: "Decisions, not dashboards — Problem → Impact → Action",
    fixCopy: "Every insight comes with the business impact in ₹ and the exact recommended action. One-click to send a payment reminder, adjust pricing, or flag a risk.",
    fixes: [
      "Structured Problem → Impact → Action feed",
      "₹ value attached to every recommendation",
      "Act now: payment reminders, pricing nudges, expense controls",
    ],
  },
];

const PainPoints = () => {
  return (
    <section className="py-24 relative">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="text-center mb-16">
          <span className="inline-block px-4 py-1.5 rounded-full bg-destructive/10 text-destructive text-sm font-semibold tracking-wide mb-4">
            Why Indian SMBs Fly Blind
          </span>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground">
            Most businesses don't know their financial future <span className="text-destructive">until it's too late.</span>
          </h2>
          <p className="text-base text-muted-foreground mt-4 max-w-2xl mx-auto">
            SpaceForge predicts, alerts and guides your decisions in real-time — so you act before problems become crises.
          </p>
        </div>

        <div className="space-y-8">
          {painPoints.map((p) => (
            <div key={p.tag} className="grid lg:grid-cols-2 gap-0 rounded-2xl border border-border overflow-hidden bg-card">
              <div className="p-8 lg:p-10 border-b lg:border-b-0 lg:border-r border-border bg-destructive/[0.03]">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 rounded-xl bg-destructive/10">
                    <p.icon className="h-6 w-6 text-destructive" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-destructive tracking-widest uppercase">{p.tag}</span>
                    <h3 className="text-xl font-bold text-foreground">{p.title}</h3>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">{p.blurb}</p>
                <div className="space-y-3">
                  {p.suffer.map((s) => (
                    <div key={s} className="flex items-start gap-2.5">
                      <AlertCircle className="h-4 w-4 text-destructive mt-0.5 shrink-0" />
                      <span className="text-sm text-muted-foreground leading-snug">{s}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 lg:p-10 bg-primary/[0.04]">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2.5 rounded-xl bg-primary/10">
                    <p.fixIcon className="h-6 w-6 text-primary" />
                  </div>
                  <span className="text-lg font-bold text-primary">SpaceForge Decision</span>
                </div>
                <h4 className="text-base text-foreground font-bold mb-2">{p.fixTitle}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed mb-6">{p.fixCopy}</p>
                <div className="space-y-3">
                  {p.fixes.map((f) => (
                    <div key={f} className="flex items-start gap-2.5">
                      <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <span className="text-sm text-muted-foreground leading-snug">{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(PainPoints);
