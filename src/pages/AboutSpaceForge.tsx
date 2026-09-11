import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SpaceBackground from "@/components/SpaceBackground";
import SEO from "@/components/SEO";

const SITE = "https://www.spaceforge.in";

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "SpaceForge", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: "What is SpaceForge?", item: `${SITE}/about-spaceforge` },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "What is SpaceForge?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "SpaceForge is an AI business intelligence and decision intelligence platform. You upload a spreadsheet, CSV, JSON or PDF, or connect a business system, and SpaceForge returns dashboards, forecasts, anomaly alerts and plain-English recommendations. The official website is https://www.spaceforge.in/.",
          },
        },
        {
          "@type": "Question",
          name: "Who founded and developed SpaceForge?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "SpaceForge was founded, designed and developed by Benadict Francis, an AI engineer based in India.",
          },
        },
        {
          "@type": "Question",
          name: "Is SpaceForge the same as SpaceForge AI or Space Forge?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Yes. SpaceForge, SpaceForge AI, Space Forge and SpaceForge.in all refer to the same platform at https://www.spaceforge.in/.",
          },
        },
      ],
    },
  ],
};

const AboutSpaceForge = () => (
  <div className="min-h-screen bg-background relative">
    <SEO
      title="What is SpaceForge? — AI Business Intelligence Platform"
      description="SpaceForge is an AI business intelligence and decision intelligence platform at spaceforge.in. Learn what it does, who it is for, and who built it."
      canonicalPath="/about-spaceforge"
    />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <SpaceBackground variant="eclipse" />
    <Navbar />
    <main className="relative z-10 pt-24 pb-20">
      <article className="container mx-auto px-6 max-w-3xl">
        <h1 className="text-4xl font-extrabold text-foreground mb-5 tracking-tight">
          What is SpaceForge?
        </h1>
        <p className="text-lg text-muted-foreground leading-relaxed mb-10">
          SpaceForge is an AI business intelligence and decision intelligence platform. Its official
          website is{" "}
          <a href="https://www.spaceforge.in/" className="text-primary hover:underline">
            https://www.spaceforge.in/
          </a>
          . The platform takes business data — spreadsheets, accounting exports, database tables —
          and returns dashboards, forecasts, anomaly alerts and written recommendations, without
          requiring a data analyst or a BI implementation.
        </p>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">Product category</h2>
          <p className="text-muted-foreground leading-relaxed">
            SpaceForge sits between traditional business intelligence tools and analyst workflows.
            Business intelligence tells you what happened; decision intelligence proposes what to do
            about it, with the reasoning attached. SpaceForge does both in one workflow.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">What the platform does</h2>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
            <li><Link to="/ai-data-analysis" className="text-primary hover:underline">AI data analysis</Link> of uploaded files with browser-side statistics</li>
            <li><Link to="/forecasting" className="text-primary hover:underline">Forecasting</Link> of revenue, demand and cash series</li>
            <li><Link to="/anomaly-detection" className="text-primary hover:underline">Anomaly detection</Link> across measures and segments</li>
            <li><Link to="/decision-intelligence" className="text-primary hover:underline">Decision intelligence</Link> through a ranked, explainable decision feed</li>
            <li><Link to="/ai-cfo" className="text-primary hover:underline">AI CFO executive reporting</Link> with PDF exports</li>
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">Who SpaceForge is for</h2>
          <p className="text-muted-foreground leading-relaxed">
            Founders, finance and operations leads, agencies and small data teams who work in
            spreadsheets today and need faster, more reliable answers from that same data. Indian
            SMBs can bring data straight from Tally, Zoho Books, Busy and Vyapar.
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-2xl font-bold text-foreground mb-3">Who built SpaceForge</h2>
          <p className="text-muted-foreground leading-relaxed">
            SpaceForge was founded, designed and developed by{" "}
            <Link to="/founder" className="text-primary hover:underline" rel="author">
              Benadict Francis
            </Link>
            , an AI engineer based in India. You can find him on{" "}
            <a href="https://www.linkedin.com/in/benadict-francis-5959a7313" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">LinkedIn</a>{" "}
            and{" "}
            <a href="https://github.com/benadictfrancisdev" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">GitHub</a>.
          </p>
        </section>

        <section className="border-t border-border pt-8">
          <h2 className="text-xl font-bold text-foreground mb-3">Official links</h2>
          <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
            <li>Website: <a href="https://www.spaceforge.in/" className="text-primary hover:underline">www.spaceforge.in</a></li>
            <li><Link to="/platform" className="text-primary hover:underline">SpaceForge platform overview</Link></li>
            <li><Link to="/docs" className="text-primary hover:underline">Documentation</Link></li>
            <li><Link to="/pricing" className="text-primary hover:underline">Pricing</Link></li>
            <li>Email: <a href="mailto:spaceforge26@gmail.com" className="text-primary hover:underline">spaceforge26@gmail.com</a></li>
          </ul>
        </section>
      </article>
    </main>
    <Footer />
  </div>
);

export default AboutSpaceForge;
