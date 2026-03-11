import { memo } from "react";
import { Bot, LayoutDashboard, FileText, MessageSquare, Database, ShieldCheck, Bell, Landmark } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "AI Agents for Cleaning & Insights",
    description: "Intelligent agents automatically detect anomalies, clean messy data, fill missing values, and surface hidden patterns in your datasets.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard Generator",
    description: "Transform raw data into beautiful, interactive dashboards with a single click. Customize charts, graphs, and visualizations effortlessly.",
  },
  {
    icon: Bell,
    title: "Insight Inbox — Proactive Intelligence",
    description: "Receive top 3 daily insights via WhatsApp or email before you even open SpaceForge. Reply to ask follow-up questions in real time.",
  },
  {
    icon: Landmark,
    title: "Indian SMB Connectors",
    description: "One-click integration with Tally Prime, Zoho Books, Busy & Vyapar. Auto-ingest ledgers, invoices, GST data — no CSV exports needed.",
  },
  {
    icon: MessageSquare,
    title: "Chat with Your Data",
    description: "Ask questions in natural language and get instant answers. Our AI understands your data and provides meaningful responses.",
  },
  {
    icon: Database,
    title: "Multiple Data Sources",
    description: "Connect Excel, SQL, CSV, JSON, S3, webhooks and more. Run operations across any data source and generate unified insights instantly.",
  },
  {
    icon: FileText,
    title: "AI Reporting Agents",
    description: "Recommendation, summary, authoring & sharing agents that build, explain, and distribute reports via PDF, Excel, HTML — even to Slack.",
  },
  {
    icon: ShieldCheck,
    title: "Unmatched Security",
    description: "Enterprise MFA, data-locking, PII governance & privacy shield. GDPR compliant, 99.9% uptime. Your data never leaves your control.",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-4">Features</p>
          <h2 className="text-3xl md:text-5xl font-bold text-foreground mb-4">
            Experience that grows<br />with your data.
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Design an AI data operating system that works for your business and streamlines insight generation at every scale.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-x-12 gap-y-12 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <div key={index} className="text-left">
              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                <feature.icon className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-bold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(Features);
