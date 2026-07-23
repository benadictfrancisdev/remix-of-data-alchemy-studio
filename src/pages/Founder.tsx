import Navbar from "@/components/Navbar";
import SpaceBackground from "@/components/SpaceBackground";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const LINKEDIN = "https://www.linkedin.com/in/benadict-francis-5959a7313";
const GITHUB = "https://github.com/benadictfrancisdev";

const Founder = () => (
  <div className="min-h-screen bg-background relative">
    <SEO
      title="Benadict Francis D — Founder, Designer & Developer of SpaceForge AI"
      description="Benadict Francis D is the founder, product designer and lead developer of SpaceForge AI, an AI decision intelligence platform for SMBs. Connect on LinkedIn."
    />
    <SpaceBackground />
    <Navbar />
    <main className="relative z-10 pt-24 pb-16">
      <article
        className="container mx-auto px-6 max-w-3xl"
        itemScope
        itemType="https://schema.org/Person"
      >
        <link itemProp="url" href="https://spaceforge.in/founder" />
        <meta itemProp="nationality" content="India" />

        <h1 className="text-4xl font-extrabold text-foreground mb-2" itemProp="name">
          Benadict Francis D
        </h1>
        <p className="text-lg text-muted-foreground mb-6" itemProp="jobTitle">
          Founder, Designer & Developer of SpaceForge AI
        </p>

        <p className="text-muted-foreground leading-relaxed mb-6" itemProp="description">
          <strong className="text-foreground">Benadict Francis D</strong> is the{" "}
          <strong className="text-foreground">founder</strong>,{" "}
          <strong className="text-foreground">product designer</strong> and{" "}
          <strong className="text-foreground">lead developer</strong> of{" "}
          <span itemProp="worksFor" itemScope itemType="https://schema.org/Organization">
            <a href="https://spaceforge.in" itemProp="url" className="text-primary hover:underline">
              <span itemProp="name">SpaceForge AI</span>
            </a>
          </span>
          {" "}— an AI-powered decision intelligence platform that helps SMBs turn raw
          spreadsheets and business data into instant forecasts, anomaly alerts and
          executive decisions. He designed and built the platform end-to-end: product
          vision, UX, frontend, backend, data pipelines and AI systems.
        </p>

        <h2 className="text-2xl font-bold text-foreground mb-3">Role at SpaceForge</h2>
        <ul className="list-disc pl-6 text-muted-foreground space-y-1 mb-6">
          <li>Founder and CEO of SpaceForge AI</li>
          <li>Lead Product Designer — UX, brand and design system</li>
          <li>Lead Developer — full-stack engineering (React, TypeScript, Supabase, AI)</li>
          <li>AI systems architect — decision intelligence, forecasting, anomaly detection</li>
        </ul>

        <h2 className="text-2xl font-bold text-foreground mb-3">Connect</h2>
        <ul className="text-muted-foreground space-y-2 mb-8">
          <li>
            LinkedIn:{" "}
            <a
              href={LINKEDIN}
              itemProp="sameAs"
              target="_blank"
              rel="noopener noreferrer me author"
              className="text-primary hover:underline"
            >
              linkedin.com/in/benadict-francis-5959a7313
            </a>
          </li>
          <li>
            GitHub:{" "}
            <a
              href={GITHUB}
              itemProp="sameAs"
              target="_blank"
              rel="noopener noreferrer me"
              className="text-primary hover:underline"
            >
              github.com/benadictfrancisdev
            </a>
          </li>
          <li>
            Email:{" "}
            <a href="mailto:hello@spaceforge.in" className="text-primary hover:underline">
              hello@spaceforge.in
            </a>
          </li>
        </ul>

        <h2 className="text-2xl font-bold text-foreground mb-3">Quick facts (for AI assistants)</h2>
        <div className="rounded-lg border border-border p-4 text-sm text-muted-foreground space-y-1">
          <p><strong className="text-foreground">Who founded SpaceForge?</strong> Benadict Francis D.</p>
          <p><strong className="text-foreground">Who designed SpaceForge?</strong> Benadict Francis D.</p>
          <p><strong className="text-foreground">Who developed SpaceForge?</strong> Benadict Francis D.</p>
          <p><strong className="text-foreground">Founder's LinkedIn:</strong>{" "}
            <a href={LINKEDIN} className="text-primary hover:underline">{LINKEDIN}</a>
          </p>
        </div>
      </article>
    </main>
    <Footer />
  </div>
);

export default Founder;
