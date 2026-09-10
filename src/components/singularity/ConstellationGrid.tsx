import { ArrowUpRight, Bot, BrainCircuit, Database, GitMerge, Plug, RadioTower } from "lucide-react";
import { Link } from "react-router-dom";

const modules = [
  { name: "Connector", code: "01", icon: Plug, copy: "Bring spreadsheets, databases, accounting systems and APIs into one governed flow.", href: "/data-agent" },
  { name: "Data", code: "02", icon: Database, copy: "Profile, clean and validate business data before any model interprets it.", href: "/ai-data-analysis" },
  { name: "Intelligence", code: "03", icon: BrainCircuit, copy: "Detect KPIs, patterns, anomalies and the drivers behind changing performance.", href: "/analytics" },
  { name: "AI", code: "04", icon: Bot, copy: "Ask in plain language and receive answers grounded in computed business statistics.", href: "/data-agent" },
  { name: "Decision", code: "05", icon: GitMerge, copy: "Turn evidence into ranked actions with impact, confidence and next steps.", href: "/decisions" },
  { name: "Operations", code: "06", icon: RadioTower, copy: "Monitor events, share reports and keep teams aligned as conditions change.", href: "/app/events" },
];

export default function ConstellationGrid() {
  return (
    <section id="features" className="singularity-section constellation-section">
      <div className="container mx-auto px-5 sm:px-6 max-w-6xl">
        <div className="singularity-section-heading">
          <p className="singularity-eyebrow">One system / Six layers</p>
          <h2>From scattered tools to one decision architecture.</h2>
          <p>Every module shares context, evidence and governance. No handoffs between disconnected products.</p>
        </div>
        <div className="constellation-grid">
          <svg className="constellation-lines" viewBox="0 0 1200 620" preserveAspectRatio="none" aria-hidden="true">
            <path d="M200 155 L600 155 L1000 155 M200 465 L600 465 L1000 465 M200 155 L600 465 M600 155 L1000 465" />
          </svg>
          {modules.map(({ name, code, icon: Icon, copy, href }) => (
            <Link to={href} key={name} className="constellation-node group">
              <div className="orbit-icon" aria-hidden="true"><Icon /></div>
              <span className="constellation-code">SYS / {code}</span>
              <h3>{name}</h3>
              <p>{copy}</p>
              <span className="constellation-link">Explore layer <ArrowUpRight /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}