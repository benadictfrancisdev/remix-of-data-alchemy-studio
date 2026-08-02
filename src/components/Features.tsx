import { memo } from "react";
import { ArrowRight, BarChart3, TrendingUp, Lightbulb, FileText, ShieldCheck, Share2 } from "lucide-react";
import { Link } from "react-router-dom";

const primary = {
  icon: BarChart3,
  label: "Decision dashboards",
  title: "Connect your data. Get a decision-ready dashboard.",
  description:
    "Bring in Excel, CSV, JSON, PDF or a live database connection and SpaceForge assembles a governed dashboard — KPIs, trends, segment breakdowns and a secure link your leadership team can open without a login.",
  cta: { text: "Start free with sample data", href: "/data-agent" },
};

const secondary = [
  {
    icon: Lightbulb,
    label: "AI analyst",
    title: "Answers, not just charts.",
    description: "Ask a question in plain language and get the driver behind the number, the segment responsible, and the recommended next action — with the underlying figures shown.",
  },
  {
    icon: TrendingUp,
    label: "Predictive analytics",
    title: "Plan the next quarter with evidence.",
    description: "Revenue, cost and cash forecasts modelled on your own history, with confidence ranges and scenario testing for the decisions that matter.",
  },
  {
    icon: FileText,
    label: "Enterprise reporting",
    title: "Board packs in one click.",
    description: "Export executive PDF reports, slide summaries and Excel workbooks with consistent formatting for investors, auditors and stakeholders.",
  },
  {
    icon: Share2,
    label: "Distribution",
    title: "Share intelligence, not attachments.",
    description: "Publish a read-only live view to teams, investors or accountants. Versioned, revocable, and always reflecting the latest run.",
  },
  {
    icon: ShieldCheck,
    label: "Security & governance",
    title: "Your data stays under your control.",
    description: "Files are processed in the browser, only anonymised statistical summaries reach the model, and every action is written to an audit trail.",
  },
];


const Features = () => {
  return (
    <section id="features" className="py-28 md:py-36 relative">
      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        <div className="max-w-2xl mb-20">
          <p className="text-[10px] font-medium tracking-[0.24em] uppercase text-muted-foreground mb-5">
            The platform
          </p>
          <h2 className="text-4xl md:text-6xl font-medium text-foreground tracking-[-0.035em] leading-[1.02]">
            An enterprise analytics team,
            <br />
            <span className="italic font-light text-foreground/55">available the moment you need it.</span>
          </h2>

        </div>

        <div className="grid lg:grid-cols-12 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          <article className="lg:col-span-7 lg:row-span-2 bg-card p-10 md:p-12 flex flex-col justify-between min-h-[420px]">
            <div>
              <div className="flex items-center gap-2 mb-8">
                <primary.icon className="w-4 h-4 text-primary" />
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
              className="inline-flex items-center gap-2 mt-8 text-sm font-medium text-primary hover:gap-3 transition-all"
            >
              {primary.cta.text} <ArrowRight className="w-4 h-4" />
            </Link>
          </article>

          {secondary.slice(0, 2).map((f) => (
            <article
              key={f.label}
              className="lg:col-span-5 bg-card p-8 md:p-9 flex flex-col gap-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <f.icon className="w-3.5 h-3.5 text-primary" />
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

          {secondary.slice(2).map((f) => (
            <article
              key={f.label}
              className="lg:col-span-4 bg-card p-8 md:p-9 flex flex-col gap-3 hover:bg-muted/30 transition-colors"
            >
              <div className="flex items-center gap-2 mb-2">
                <f.icon className="w-3.5 h-3.5 text-primary" />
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
