import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import SpaceBackground from "@/components/SpaceBackground";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";

const URL = "https://www.spaceforge.in/blog/indian-business-intelligence-features-explained";
const PUBLISHED = "2026-08-03";
const PHOTO_PATH = "/founder-benadict-francis.jpg";
const PHOTO_URL = `https://www.spaceforge.in${PHOTO_PATH}`;
const LINKEDIN = "https://www.linkedin.com/in/benadict-francis-5959a7313/";

const TITLE = "Indian Business Intelligence in SpaceForge — How Every Feature Works";
const DESCRIPTION =
  "A deep, practical explanation of SpaceForge's Indian Business Intelligence layer: Tally, Zoho Books, Busy and Vyapar sync plus the five AI modules — churn prediction, inventory optimization, revenue-drop diagnosis, customer segmentation and sales performance.";

const modules = [
  {
    name: "E-commerce Churn Predictor",
    what: "Finds the customers who are quietly slipping away before the revenue actually disappears.",
    how: [
      "Your order or customer sheet is profiled in the browser: recency of last purchase, purchase frequency, average order value and lifetime spend are computed locally.",
      "Only the statistical summary — never the raw customer rows in full — is combined with anonymised sample records and sent to the analysis engine.",
      "The engine returns a ranked risk list with a 0–100 score per customer, the reason behind the score, and one concrete retention action.",
    ],
    read: "Treat scores above 70 as urgent. The 'reason' field tells you whether the risk is price, frequency, or service driven, so the win-back offer can match the cause.",
  },
  {
    name: "Retail Inventory Optimizer",
    what: "Turns a sales-and-stock sheet into a restock list with quantities and urgency.",
    how: [
      "Velocity per SKU is calculated from sales history, then compared against remaining stock to estimate days-of-cover.",
      "Seasonality and slow-mover signals are extracted from the categorical breakdown of your data.",
      "The engine outputs SKU, recommended quantity, urgency (now / this week / this month) and the justification behind each line.",
    ],
    read: "Order the 'now' bucket first — those SKUs are projected to stock out before your usual replenishment cycle completes.",
  },
  {
    name: "Revenue Drop Diagnoser",
    what: "Answers the hardest question in any review meeting: why did revenue fall?",
    how: [
      "Revenue is decomposed across every dimension present in your data — region, product, channel, salesperson, customer segment.",
      "Each dimension's contribution to the total change is quantified as an impact percentage.",
      "The result is a ranked root-cause list, so a 12% drop becomes '−8% from South region wholesale, −3% from one product line, −1% mix'.",
    ],
    read: "Fix the top two root causes first. Anything below 2% impact is usually noise, not a trend.",
  },
  {
    name: "Customer Segmentation Engine",
    what: "Groups your customer base into segments you can actually act on.",
    how: [
      "RFM-style scoring (recency, frequency, monetary value) is computed client-side across the full dataset.",
      "Clusters are labelled in plain business language — High Value, At Risk, Frequent Buyers, One-time — with the share of your base in each.",
      "Every segment ships with a recommended action, not just a description.",
    ],
    read: "Size matters: a 4% High Value segment often carries 40% of revenue. Protect it before chasing new acquisition.",
  },
  {
    name: "Sales Performance Tracker",
    what: "Compares reps, regions and products on the same footing.",
    how: [
      "Performance metrics are normalised so a small territory isn't unfairly compared with a metro one.",
      "Top performers and underperformers are surfaced side by side with the metric that drove the ranking.",
      "Each underperformer gets a specific coaching recommendation rather than a generic 'improve conversion'.",
    ],
    read: "Look for the pattern across underperformers — if three reps fail on the same metric, it's a process problem, not a people problem.",
  },
];

const connectors = [
  { name: "Tally", detail: "Sync ledgers, sales registers and stock summaries without weekly Excel exports." },
  { name: "Zoho Books", detail: "Auto-import invoices, payments and customer masters on a schedule." },
  { name: "Busy", detail: "Seamless sync of accounting and inventory data used across Indian distribution." },
  { name: "Vyapar", detail: "Direct connect for small retail and trading businesses running on mobile billing." },
];

const faqs = [
  {
    q: "Does my raw business data leave my computer?",
    a: "No. Profiling, statistics and PII scanning run entirely in your browser. Only an anonymised statistical summary is sent for analysis, and raw ledgers are never stored in full.",
  },
  {
    q: "Do I need to connect Tally or Zoho to use these features?",
    a: "No. Every module works on a plain CSV or Excel upload. Connectors simply remove the manual export step and keep insights continuously fresh.",
  },
  {
    q: "How much data is needed for useful results?",
    a: "As a rule of thumb: 200+ transaction rows for segmentation and churn, and at least two comparable periods for revenue-drop diagnosis and inventory velocity.",
  },
  {
    q: "Are the outputs explainable?",
    a: "Yes. Every insight carries the reason, the affected dimension and a recommended action, so finance and ops teams can audit the logic before acting on it.",
  },
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BlogPosting",
      "@id": `${URL}#article`,
      headline: TITLE,
      description: DESCRIPTION,
      image: PHOTO_URL,
      datePublished: PUBLISHED,
      dateModified: PUBLISHED,
      inLanguage: "en",
      mainEntityOfPage: { "@type": "WebPage", "@id": URL },
      articleSection: "Product",
      keywords:
        "Indian business intelligence, Tally analytics, Zoho Books reporting, churn prediction India, inventory optimization SMB, revenue drop analysis, customer segmentation, SpaceForge AI",
      author: {
        "@type": "Person",
        "@id": "https://www.spaceforge.in/founder#benadict-francis",
        name: "Benadict Francis",
        jobTitle: "Founder & AI Engineer",
        url: "https://www.spaceforge.in/founder",
        image: PHOTO_URL,
        sameAs: [LINKEDIN],
      },
      publisher: {
        "@type": "Organization",
        name: "SpaceForge AI",
        url: "https://www.spaceforge.in",
        logo: { "@type": "ImageObject", url: "https://www.spaceforge.in/favicon.ico" },
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${URL}#faq`,
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.spaceforge.in" },
        { "@type": "ListItem", position: 2, name: "Blog", item: "https://www.spaceforge.in/blog" },
        { "@type": "ListItem", position: 3, name: TITLE, item: URL },
      ],
    },
  ],
};

const BlogIndianIntel = () => (
  <div className="min-h-screen bg-background relative">
    <SEO title={`${TITLE} | SpaceForge AI`} description={DESCRIPTION} />
    <SpaceBackground variant="spiral" />
    <Navbar />
    <main className="relative z-10 pt-24 pb-20">
      <article className="container mx-auto px-6 max-w-3xl" itemScope itemType="https://schema.org/BlogPosting">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />

        <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
          <Link to="/" className="hover:underline">Home</Link> ·{" "}
          <Link to="/blog" className="hover:underline">Blog</Link>
        </nav>

        <header className="mt-6">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Product Deep Dive</p>
          <h1 className="mt-3 text-3xl md:text-5xl font-bold tracking-tight leading-tight" itemProp="headline">
            {TITLE}
          </h1>
          <p className="mt-5 text-lg text-muted-foreground" itemProp="description">{DESCRIPTION}</p>

          <div className="mt-8 flex items-center gap-4 border-y border-border py-5">
            <img
              src={PHOTO_PATH}
              alt="Benadict Francis, Founder & AI Engineer of SpaceForge AI"
              className="h-14 w-14 rounded-full object-cover"
              loading="lazy"
            />
            <div className="text-sm">
              <p className="font-semibold">
                <Link to="/founder" rel="author" className="hover:underline">Benadict Francis</Link>
              </p>
              <p className="text-muted-foreground">
                Founder &amp; AI Engineer, SpaceForge AI ·{" "}
                <time dateTime={PUBLISHED} itemProp="datePublished">August 3, 2026</time>
              </p>
            </div>
          </div>
        </header>

        <div className="mt-10 space-y-6 text-base leading-relaxed text-foreground/90" itemProp="articleBody">
          <p>
            Most Indian businesses already have the data they need. It sits inside Tally ledgers, Zoho invoices,
            Busy stock registers and Vyapar bills — and once a week somebody exports it into a spreadsheet that
            nobody has time to analyse. The Indian Business Intelligence layer in SpaceForge exists to close that
            last gap: from export to decision, without a data team.
          </p>
          <p>
            This post explains exactly what the layer does, how each module works under the hood, and how to read
            the output so it changes what you do on Monday morning.
          </p>

          <h2 className="pt-6 text-2xl font-bold tracking-tight">1. The sync layer: your tools, connected once</h2>
          <p>
            Instead of manual exports, SpaceForge connects to the accounting and billing software Indian SMBs
            actually run. You authorise the connection once; from then on the data refreshes on a schedule and
            every dashboard, forecast and insight stays current.
          </p>
          <ul className="space-y-3">
            {connectors.map((c) => (
              <li key={c.name} className="rounded-lg border border-border bg-card/60 p-4">
                <p className="font-semibold">{c.name}</p>
                <p className="mt-1 text-sm text-muted-foreground">{c.detail}</p>
              </li>
            ))}
          </ul>
          <p>
            If you would rather not connect anything, every feature below works on a plain CSV or Excel upload.
            The connectors only remove the repetitive step.
          </p>

          <h2 className="pt-6 text-2xl font-bold tracking-tight">2. How the analysis actually runs</h2>
          <p>
            The layer follows a stats-first design. Before any AI reasoning happens, your dataset is profiled in
            the browser: column types are inferred, numeric distributions are computed, categorical values are
            ranked, and a privacy scan flags anything that looks like personal information. Those deterministic
            statistics do the heavy lifting.
          </p>
          <p>
            Only the compact summary — row counts, aggregates, top values, and a small anonymised sample — is
            passed to the reasoning engine, which converts numbers into an explanation and a recommended action.
            This keeps results consistent, keeps sensitive records on your machine, and keeps the analysis fast
            even on large files.
          </p>

          <h2 className="pt-6 text-2xl font-bold tracking-tight">3. The five intelligence modules</h2>
          {modules.map((m, i) => (
            <section key={m.name} className="rounded-xl border border-border bg-card/60 p-6">
              <h3 className="text-lg font-semibold">{`3.${i + 1} ${m.name}`}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{m.what}</p>
              <p className="mt-4 text-sm font-medium">How it works</p>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                {m.how.map((step) => (
                  <li key={step.slice(0, 30)}>{step}</li>
                ))}
              </ol>
              <p className="mt-4 text-sm">
                <span className="font-medium">How to read it: </span>
                <span className="text-muted-foreground">{m.read}</span>
              </p>
            </section>
          ))}

          <h2 className="pt-6 text-2xl font-bold tracking-tight">4. A realistic workflow</h2>
          <p>
            A distributor in Coimbatore starts the week by opening the dashboard that synced overnight from Tally.
            Revenue is down 9%. The Revenue Drop Diagnoser attributes most of it to one region and one product
            line. Segmentation shows the High Value cohort shrank. Churn flags eleven accounts above 70% risk,
            nine of them in that same region. Inventory confirms the top SKU for those accounts went out of stock
            three weeks ago. Four modules, one causal chain, one clear action — restock and call eleven customers.
          </p>

          <h2 className="pt-6 text-2xl font-bold tracking-tight">5. Frequently asked questions</h2>
          <div className="space-y-4">
            {faqs.map((f) => (
              <div key={f.q} className="rounded-lg border border-border bg-card/60 p-4">
                <p className="font-semibold text-sm">{f.q}</p>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        <section className="mt-14 rounded-xl border border-border bg-card/60 p-6">
          <h2 className="text-lg font-semibold">Try it on your own numbers</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Upload a sales or customer export and run any of the five modules in under two minutes.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <Link to="/data-agent" className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:opacity-90 transition-opacity">
              Try SpaceForge free
            </Link>
            <Link to="/blog" className="rounded-md border border-border px-4 py-2 hover:bg-muted transition-colors">
              Back to blog
            </Link>
            <Link to="/founder" className="rounded-md border border-border px-4 py-2 hover:bg-muted transition-colors">
              About the founder
            </Link>
          </div>
        </section>
      </article>
    </main>
    <Footer />
  </div>
);

export default BlogIndianIntel;
