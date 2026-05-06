import { memo } from "react";
import { ArrowRight, Wallet, TrendingUp, Users, AlertTriangle, Activity, Bell } from "lucide-react";
import { Link } from "react-router-dom";

const primary = {
  icon: Wallet,
  label: "Cash · Live",
  title: "Know your runway before the crunch.",
  description:
    "SpaceForge projects your cash position 30, 60, and 90 days out — continuously. The moment your runway turns risky, you'll know which receivables to chase first and the exact rupee value at stake.",
  cta: { text: "See your runway", href: "/decisions" },
};

const secondary = [
  {
    icon: TrendingUp,
    label: "Forecast",
    title: "Revenue & profit, predicted.",
    description: "Models trained on your books predict next month's numbers — and flag the cause of any drift.",
  },
  {
    icon: Users,
    label: "Risk",
    title: "Customers about to leave.",
    description: "Every customer scored for late-payment and churn risk. The 10 to call this week, ranked by ₹ at stake.",
  },
  {
    icon: AlertTriangle,
    label: "Anomaly",
    title: "Expense leaks, the day they start.",
    description: "Vendor overcharges, duplicate payments, and category drift caught before they compound.",
  },
  {
    icon: Activity,
    label: "Score",
    title: "One number for business health.",
    description: "Forge Score: 0–100, refreshed daily, with the top three actions to move it.",
  },
  {
    icon: Bell,
    label: "Act",
    title: "Insight to action, in one click.",
    description: "Trigger payment reminders, pricing nudges, and expense controls without leaving the feed.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-28 md:py-36 relative">
      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        <div className="max-w-2xl mb-20">
          <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-muted-foreground mb-5">
            What it does
          </p>
          <h2 className="text-4xl md:text-6xl font-medium text-foreground tracking-[-0.035em] leading-[1.02]">
            Six decisions, every day.
            <br />
            <span className="italic font-light text-foreground/55">No dashboards required.</span>
          </h2>
        </div>

        {/* Signature asymmetric grid */}
        <div className="grid lg:grid-cols-12 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          {/* Hero card spans 2 rows */}
          <article className="lg:col-span-7 lg:row-span-2 bg-card p-10 md:p-12 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex items-center gap-2 mb-8">
                <primary.icon className="w-4 h-4 text-foreground/70" />
                <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
                  {primary.label}
                </span>
              </div>
              <h3 className="text-3xl md:text-4xl font-medium text-foreground tracking-[-0.025em] leading-[1.1] mb-5 max-w-md">
                {primary.title}
              </h3>
              <p className="text-base text-muted-foreground leading-[1.65] max-w-md font-light">
                {primary.description}
              </p>
            </div>
            <Link
              to={primary.cta.href}
              className="inline-flex items-center gap-2 mt-8 text-sm font-medium text-foreground hover:gap-3 transition-all"
            >
              {primary.cta.text} <ArrowRight className="w-4 h-4" />
            </Link>
          </article>

          {/* First two secondary fill the right column (2 rows) */}
          {secondary.slice(0, 2).map((f) => (
            <article
              key={f.label}
              className="lg:col-span-5 bg-card p-8 md:p-9 flex flex-col gap-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <f.icon className="w-3.5 h-3.5 text-foreground/60" />
                <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
                  {f.label}
                </span>
              </div>
              <h4 className="text-lg md:text-xl font-medium text-foreground tracking-[-0.015em] leading-snug">
                {f.title}
              </h4>
              <p className="text-sm text-muted-foreground leading-[1.6] font-light">
                {f.description}
              </p>
            </article>
          ))}

          {/* Bottom row: 3 cards across full 12 cols */}
          {secondary.slice(2).map((f) => (
            <article
              key={f.label}
              className="lg:col-span-4 bg-card p-8 md:p-9 flex flex-col gap-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <f.icon className="w-3.5 h-3.5 text-foreground/60" />
                <span className="text-[10px] font-medium tracking-[0.22em] uppercase text-muted-foreground">
                  {f.label}
                </span>
              </div>
              <h4 className="text-lg md:text-xl font-medium text-foreground tracking-[-0.015em] leading-snug">
                {f.title}
              </h4>
              <p className="text-sm text-muted-foreground leading-[1.6] font-light">
                {f.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Features);
