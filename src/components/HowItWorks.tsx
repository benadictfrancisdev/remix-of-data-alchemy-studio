import { memo } from "react";
import { Upload, ScanSearch, BarChart3, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Your Data",
    description: "Simply drag and drop your CSV, Excel, or JSON files. We support all major data formats.",
  },
  {
    icon: ScanSearch,
    step: "02",
    title: "AI Processing",
    description: "Our intelligent agents automatically clean, validate, and analyze your data for insights.",
  },
  {
    icon: BarChart3,
    step: "03",
    title: "Explore Insights",
    description: "View interactive dashboards, ask questions, and discover hidden patterns in your data.",
  },
  {
    icon: Download,
    step: "04",
    title: "Export & Share",
    description: "Generate beautiful PDF reports or export your dashboards for stakeholder presentations.",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      {/* Dark teal background */}
      <div className="absolute inset-0 bg-foreground dark:bg-card" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-primary mb-4">Steps Involved</p>
          <h2 className="text-3xl md:text-5xl font-bold text-background dark:text-foreground mb-4">
            Turn raw data into <span className="text-primary">actionable insights.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <div
              key={index}
              className="relative rounded-2xl p-6 border border-background/10 dark:border-border bg-background/5 dark:bg-card/50 backdrop-blur-sm"
            >
              {/* Step number */}
              <div className="text-5xl font-bold text-primary/20 mb-4">{step.step}</div>

              {/* Icon */}
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                <step.icon className="w-6 h-6 text-primary" />
              </div>

              <h3 className="text-lg font-bold text-background dark:text-foreground mb-2">{step.title}</h3>
              <p className="text-sm text-background/70 dark:text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default memo(HowItWorks);
