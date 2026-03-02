import { Upload, Cpu, BarChart3, Download } from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Your Data",
    description: "Simply drag and drop your CSV, Excel, or JSON files. We support all major data formats.",
  },
  {
    icon: Cpu,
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
      <div className="absolute inset-0 bg-gradient-to-b from-background via-card/20 to-background" />

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            How It
            <span
              style={{
                background: "linear-gradient(135deg, hsl(215 90% 60%), hsl(250 80% 65%))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            > Works</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            From raw data to actionable insights in four simple steps.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-8 max-w-6xl mx-auto">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              {index < steps.length - 1 && (
                <div
                  className="hidden md:block absolute top-10 left-[60%] w-full h-px"
                  style={{
                    background: "linear-gradient(90deg, hsl(215 90% 55% / 0.4) 0%, hsl(250 80% 60% / 0.1) 100%)",
                  }}
                />
              )}

              <div className="text-center group">
                {/* Step Number with glow */}
                <div
                  className="text-6xl font-bold mb-4 transition-all duration-300"
                  style={{
                    color: "hsl(var(--muted) / 0.4)",
                  }}
                >
                  <span className="group-hover:text-primary/20 transition-colors duration-300">{step.step}</span>
                </div>

                {/* Icon with blue glow on hover */}
                <div
                  className="w-20 h-20 mx-auto rounded-2xl bg-secondary border border-border/50 flex items-center justify-center mb-6 group-hover:border-primary/50 transition-all duration-300"
                  style={{
                    boxShadow: "none",
                  }}
                  onMouseEnter={(e) => {
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "0 0 25px hsl(215 90% 55% / 0.2)";
                    (e.currentTarget as HTMLDivElement).style.background = "hsl(215 90% 55% / 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
                    (e.currentTarget as HTMLDivElement).style.background = "";
                  }}
                >
                  <step.icon className="w-9 h-9 text-primary" />
                </div>

                <h3 className="text-xl font-semibold mb-3 text-foreground">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import { memo } from "react";
export default memo(HowItWorks);
