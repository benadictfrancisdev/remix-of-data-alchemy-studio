import { Bot, LayoutDashboard, FileText, MessageSquare } from "lucide-react";

const features = [
  {
    icon: Bot,
    title: "AI Agents for Cleaning & Insights",
    description: "Intelligent agents automatically detect anomalies, clean messy data, fill missing values, and surface hidden patterns in your datasets.",
    gradientFrom: "215 90% 55%",
    gradientTo: "200 85% 50%",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard Generator",
    description: "Transform raw data into beautiful, interactive dashboards with a single click. Customize charts, graphs, and visualizations effortlessly.",
    gradientFrom: "200 85% 50%",
    gradientTo: "250 80% 60%",
  },
  {
    icon: FileText,
    title: "PDF Export",
    description: "Generate professional reports and export your insights as polished PDF documents ready for presentations and stakeholders.",
    gradientFrom: "250 80% 60%",
    gradientTo: "280 65% 55%",
  },
  {
    icon: MessageSquare,
    title: "Chat with Your Data",
    description: "Ask questions in natural language and get instant answers. Our AI understands your data and provides meaningful responses.",
    gradientFrom: "280 65% 55%",
    gradientTo: "215 90% 55%",
  },
];

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      {/* Background Glows */}
      <div
        className="absolute top-1/2 left-0 w-[400px] h-[400px] rounded-full blur-[150px]"
        style={{ background: "hsl(215 90% 55% / 0.08)" }}
      />
      <div
        className="absolute top-1/3 right-0 w-[300px] h-[300px] rounded-full blur-[120px]"
        style={{ background: "hsl(250 80% 60% / 0.06)" }}
      />

      <div className="container mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            Powerful Features for
            <span
              className="block"
              style={{
                background: "linear-gradient(135deg, hsl(215 90% 60%), hsl(250 80% 65%))",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Data Excellence
            </span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Everything you need to turn raw data into valuable insights, all powered by cutting-edge AI technology.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-5xl mx-auto">
          {features.map((feature, index) => (
            <div
              key={index}
              className="group relative p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 hover:border-primary/30 transition-all duration-300 hover:-translate-y-1"
              style={{
                boxShadow: "var(--shadow-card)",
              }}
            >
              {/* Icon */}
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-shadow duration-300"
                style={{
                  background: `linear-gradient(135deg, hsl(${feature.gradientFrom}), hsl(${feature.gradientTo}))`,
                  boxShadow: "var(--shadow-button)",
                }}
              >
                <feature.icon className="w-7 h-7 text-white" />
              </div>

              <h3 className="text-xl font-semibold mb-3 text-foreground group-hover:text-primary transition-colors duration-200">
                {feature.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">{feature.description}</p>

              {/* Hover glow overlay */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 30% 30%, hsl(${feature.gradientFrom} / 0.06) 0%, transparent 60%)`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import { memo } from "react";
export default memo(Features);
