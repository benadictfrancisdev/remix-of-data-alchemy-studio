import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SpaceBackground from "@/components/SpaceBackground";
import SEO from "@/components/SEO";
import { FEATURE_PAGES } from "@/data/featurePages";

const SITE = "https://www.spaceforge.in";

const breadcrumb = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "SpaceForge", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Platform", item: `${SITE}/platform` },
  ],
};

const Platform = () => (
  <div className="min-h-screen bg-background relative">
    <SEO
      title="SpaceForge Platform — AI Business Intelligence & Decision Intelligence"
      description="The SpaceForge platform turns business files and connected systems into dashboards, forecasts, anomaly alerts, executive reports and ranked decisions."
      canonicalPath="/platform"
    />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
    <SpaceBackground variant="core" />
    <Navbar />
    <main className="relative z-10 pt-24 pb-20">
      <div className="container mx-auto px-6 max-w-3xl">
        <h1 className="text-4xl font-extrabold text-foreground mb-5 tracking-tight">
          SpaceForge Platform — AI business intelligence and decision intelligence
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed mb-10">
          SpaceForge is an AI business intelligence platform that takes the data you already have —
          spreadsheets, exports and connected business systems — and returns dashboards, forecasts,
          anomaly alerts and written recommendations. It is built for founders, finance teams,
          operations leads and small data teams who need answers without a BI project.
        </p>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">How the platform is structured</h2>
          <p className="text-muted-foreground leading-relaxed mb-4">
            Every workflow starts with the Data Agent, where a file is parsed and profiled in your browser.
            From there the same dataset powers the analytics modules, the forecast engine and the decision feed.
          </p>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
            <li>Data Agent — upload, profile and question a dataset</li>
            <li>Analytics Hub — KPI tiles, saved views and filtered exploration</li>
            <li>Decision Feed — ranked, explainable recommendations</li>
            <li>Report generation — executive summaries and PDF exports</li>
            <li>Spreadsheet and accounting-software exports, plus database sources</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">Capabilities</h2>
          <ul className="space-y-4">
            {FEATURE_PAGES.map((f) => (
              <li key={f.slug}>
                <Link to={f.path} className="text-foreground font-semibold hover:underline">
                  {f.h1}
                </Link>
                <p className="text-muted-foreground text-sm mt-1">{f.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">Privacy model</h2>
          <p className="text-muted-foreground leading-relaxed">
            SpaceForge computes statistics in the browser and sends only statistical summaries for AI
            narration. Raw rows are not shipped to the analysis layer. Read the{" "}
            <Link to="/privacy" className="text-primary hover:underline">privacy policy</Link> for details.
          </p>
        </section>

        <section className="border-t border-border pt-8">
          <h2 className="text-xl font-bold text-foreground mb-3">Next steps</h2>
          <p className="text-muted-foreground leading-relaxed">
            See <Link to="/pricing" className="text-primary hover:underline">plans and limits</Link>, read the{" "}
            <Link to="/docs" className="text-primary hover:underline">SpaceForge documentation</Link>, or learn{" "}
            <Link to="/about-spaceforge" className="text-primary hover:underline">what SpaceForge is</Link>.
            SpaceForge was founded and developed by{" "}
            <Link to="/founder" className="text-primary hover:underline">Benadict Francis</Link>.
          </p>
        </section>
      </div>
    </main>
    <Footer />
  </div>
);

export default Platform;
