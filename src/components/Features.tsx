import { memo } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  {
    label: "REAL-TIME ENGINE",
    dotColor: "bg-primary",
    title: "Live data streams",
    highlight: "with zero lag",
    description: "Ingest billions of events per second from any source. Our plasma-core engine processes and routes data before the next frame renders.",
    cta: { text: "Explore Streams", href: "/data-agent" },
    visual: "chart",
  },
  {
    label: "AI ENGINE",
    dotColor: "bg-accent",
    title: "Predictive AI",
    highlight: "built in",
    description: "Autoregressive models run on every dataset, surfacing patterns before they become problems.",
    visual: "wave",
  },
  {
    label: "QUERY LAYER",
    dotColor: "bg-purple-500",
    title: "SQL on",
    highlight: "any data source",
    description: "Query your streaming data with familiar SQL — no warehouse required.",
    visual: "code",
  },
  {
    label: "OBSERVABILITY",
    dotColor: "bg-primary",
    title: "Metrics &",
    highlight: "Alerts",
    description: "Set thresholds, get notified, auto-remediate.",
    visual: "bars",
  },
  {
    label: "CONNECT",
    dotColor: "bg-accent",
    title: "300+",
    highlight: "Integrations",
    description: "Kafka, Postgres, S3, Snowflake, dbt, and more — plug in instantly.",
    tags: ["kafka", "postgres", "s3", "snowflake"],
    extraTag: "+296 more",
  },
  {
    label: "SECURITY",
    dotColor: "bg-primary",
    title: "Enterprise",
    highlight: "grade security",
    description: "SOC2 Type II, GDPR, HIPAA. End-to-end encryption on every byte.",
    badges: ["SOC2", "GDPR", "HIPAA"],
  },
];

const MiniChart = () => (
  <div className="mt-6 rounded-xl bg-secondary/50 border border-border p-4 h-32 flex items-end gap-1">
    {[30, 45, 35, 50, 42, 55, 48, 60, 52, 65, 58, 50, 45, 55, 62, 58, 52, 48].map((h, i) => (
      <div key={i} className="flex-1 rounded-sm bg-primary/40" style={{ height: `${h}%` }}>
        <div className="w-full rounded-sm bg-primary" style={{ height: `${60 + Math.random() * 30}%` }} />
      </div>
    ))}
  </div>
);

const MiniWave = () => (
  <div className="mt-6 h-28 flex items-center justify-center">
    <svg viewBox="0 0 200 60" className="w-full h-full" fill="none">
      <path d="M0 40 Q25 10 50 40 Q75 70 100 40 Q125 10 150 40 Q175 70 200 40" stroke="hsl(30 95% 55%)" strokeWidth="2.5" fill="none" />
      <path d="M0 40 Q25 10 50 40 Q75 70 100 40 Q125 10 150 40 Q175 70 200 40" stroke="hsl(30 95% 55% / 0.15)" strokeWidth="8" fill="none" />
    </svg>
  </div>
);

const MiniBars = () => (
  <div className="mt-6 flex items-end gap-2 h-28 px-4">
    {[40, 55, 70, 50, 80, 65, 90, 75].map((h, i) => (
      <div key={i} className="flex-1 rounded-t-sm" style={{ height: `${h}%`, background: `linear-gradient(to top, hsl(190 95% 50%), hsl(200 80% 60%))` }} />
    ))}
  </div>
);

const MiniCode = () => (
  <div className="mt-6 rounded-xl bg-secondary/50 border border-border p-4 font-mono text-xs text-muted-foreground">
    <p><span className="text-primary">→</span> SELECT event, count(*)</p>
    <p className="pl-4">FROM stream</p>
    <p className="pl-4">GROUP BY event;</p>
    <p className="mt-2 text-primary">✓ 2.1M rows in 0.2ms</p>
  </div>
);

const Features = () => {
  return (
    <section id="features" className="py-24 relative">
      <div className="container mx-auto px-6 relative z-10">
        {/* Top row — 2 large cards + 1 medium */}
        <div className="grid lg:grid-cols-5 gap-6 max-w-6xl mx-auto mb-6">
          {/* Card 1 — Real-time Engine (large) */}
          <div className="lg:col-span-3 rounded-2xl bg-card border border-border p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${features[0].dotColor}`} />
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{features[0].label}</span>
            </div>
            <h3 className="text-2xl font-bold text-foreground">{features[0].title}</h3>
            <p className="text-2xl font-bold text-primary">{features[0].highlight}</p>
            <p className="text-sm text-muted-foreground mt-3 max-w-md">{features[0].description}</p>
            <MiniChart />
            {features[0].cta && (
              <Link to={features[0].cta.href} className="inline-flex items-center gap-2 mt-5 text-sm font-bold text-primary uppercase tracking-wider hover:gap-3 transition-all">
                {features[0].cta.text} <ArrowRight className="w-4 h-4" />
              </Link>
            )}
          </div>

          {/* Card 2 — AI Engine */}
          <div className="lg:col-span-2 rounded-2xl bg-card border border-border p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${features[1].dotColor}`} />
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{features[1].label}</span>
            </div>
            <h3 className="text-2xl font-bold text-foreground">{features[1].title}</h3>
            <p className="text-2xl font-bold text-accent">{features[1].highlight}</p>
            <p className="text-sm text-muted-foreground mt-3">{features[1].description}</p>
            <MiniWave />
          </div>
        </div>

        {/* Bottom row — 3 equal cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {/* Query Layer */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${features[2].dotColor}`} />
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{features[2].label}</span>
            </div>
            <h3 className="text-xl font-bold text-foreground">{features[2].title}</h3>
            <p className="text-xl font-bold text-purple-400">{features[2].highlight}</p>
            <p className="text-sm text-muted-foreground mt-3">{features[2].description}</p>
            <MiniCode />
          </div>

          {/* Observability */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${features[3].dotColor}`} />
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{features[3].label}</span>
            </div>
            <h3 className="text-xl font-bold text-foreground">{features[3].title}</h3>
            <p className="text-xl font-bold text-foreground">{features[3].highlight}</p>
            <p className="text-sm text-muted-foreground mt-3">{features[3].description}</p>
            <MiniBars />
          </div>

          {/* Connect + Security split */}
          <div className="rounded-2xl bg-card border border-border p-8">
            <div className="flex items-center gap-2 mb-4">
              <div className={`w-2 h-2 rounded-full ${features[4].dotColor}`} />
              <span className="text-[10px] font-semibold tracking-[0.15em] uppercase text-muted-foreground">{features[4].label}</span>
            </div>
            <h3 className="text-xl font-bold text-foreground">{features[4].title}</h3>
            <p className="text-xl font-bold text-accent">{features[4].highlight}</p>
            <p className="text-sm text-muted-foreground mt-3">{features[4].description}</p>
            <div className="flex flex-wrap gap-2 mt-5">
              {features[4].tags?.map((t) => (
                <span key={t} className="px-3 py-1.5 rounded-full border border-border text-xs text-muted-foreground">{t}</span>
              ))}
              <span className="px-3 py-1.5 rounded-full border border-border text-xs text-muted-foreground">{features[4].extraTag}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default memo(Features);
