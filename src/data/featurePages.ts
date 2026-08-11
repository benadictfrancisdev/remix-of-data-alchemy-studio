export interface FeaturePageSection {
  heading: string;
  body: string;
  bullets?: string[];
}

export interface FeaturePageContent {
  slug: string;
  path: string;
  title: string;
  description: string;
  h1: string;
  intro: string;
  sections: FeaturePageSection[];
  related: { label: string; href: string }[];
}

/**
 * Public marketing/SEO pages. Every claim below maps to functionality that
 * already exists in the SpaceForge application (Data Agent, Analytics Hub,
 * Decision Feed, predictive-forecast edge function, CEO Mode briefings).
 */
export const FEATURE_PAGES: FeaturePageContent[] = [
  {
    slug: "ai-data-analysis",
    path: "/ai-data-analysis",
    title: "AI Data Analysis — SpaceForge",
    description:
      "Upload a spreadsheet, CSV, JSON or PDF and SpaceForge profiles it in your browser, runs the statistics and explains the result in plain English.",
    h1: "AI data analysis in SpaceForge",
    intro:
      "SpaceForge analyses business files the way an analyst would: it profiles every column, runs the descriptive and comparative statistics first, then uses AI only to explain what the numbers mean.",
    sections: [
      {
        heading: "How the analysis runs",
        body: "Files are parsed in the browser. SpaceForge infers column types, detects dates and currencies, and computes distributions, correlations and segment breakdowns before any AI call is made.",
        bullets: [
          "Excel, CSV, JSON and PDF inputs",
          "Automatic column typing and schema normalisation",
          "Statistics computed client-side, so raw rows stay on your device",
          "Plain-English narrative generated from the statistical summary",
        ],
      },
      {
        heading: "What you get back",
        body: "A dashboard of the key measures, a written summary of the drivers behind them, and an exportable report you can share with your team.",
      },
    ],
    related: [
      { label: "the SpaceForge platform", href: "/platform" },
      { label: "forecasting", href: "/forecasting" },
      { label: "anomaly detection", href: "/anomaly-detection" },
    ],
  },
  {
    slug: "forecasting",
    path: "/forecasting",
    title: "Forecasting — SpaceForge",
    description:
      "Project revenue, demand and cash trends from your own historical data with SpaceForge's time-series forecasting and scenario views.",
    h1: "Forecasting with SpaceForge",
    intro:
      "SpaceForge builds forward-looking projections directly from the history in your uploaded data — no modelling setup, no separate data science stack.",
    sections: [
      {
        heading: "Time-series projections",
        body: "Once a date column and a measure are detected, SpaceForge fits a trend with seasonality and produces a projection band rather than a single fragile number.",
        bullets: [
          "Trend and seasonality decomposition",
          "Confidence ranges instead of point guesses",
          "Works on revenue, orders, inventory and cash series",
        ],
      },
      {
        heading: "Asking questions about the forecast",
        body: "The forecast view is conversational: you can ask why a projection moved and get the contributing segments back in plain language.",
      },
    ],
    related: [
      { label: "decision intelligence", href: "/decision-intelligence" },
      { label: "AI data analysis", href: "/ai-data-analysis" },
    ],
  },
  {
    slug: "anomaly-detection",
    path: "/anomaly-detection",
    title: "Anomaly Detection — SpaceForge",
    description:
      "SpaceForge flags outliers, sudden drops and data-quality problems in business data, then explains the likely cause in plain English.",
    h1: "Anomaly detection in business data",
    intro:
      "Most reporting problems are noticed too late. SpaceForge scans each measure for statistical outliers and structural breaks as soon as your data is loaded.",
    sections: [
      {
        heading: "What gets flagged",
        body: "Values far outside the expected distribution, abrupt period-over-period breaks, missing or malformed records, and segments moving against the overall trend.",
        bullets: [
          "Statistical outliers per measure and per segment",
          "Revenue-drop diagnosis with contributing dimensions",
          "Data-quality and completeness scoring",
        ],
      },
      {
        heading: "From alert to explanation",
        body: "Each flag is paired with the segments that moved most, so you get a cause to investigate rather than a red dot on a chart.",
      },
    ],
    related: [
      { label: "the SpaceForge platform", href: "/platform" },
      { label: "decision intelligence", href: "/decision-intelligence" },
    ],
  },
  {
    slug: "decision-intelligence",
    path: "/decision-intelligence",
    title: "Decision Intelligence — SpaceForge",
    description:
      "SpaceForge turns analysis into ranked, explainable recommendations so teams can act on data instead of only reading it.",
    h1: "Decision intelligence, not just dashboards",
    intro:
      "Decision intelligence is the step after business intelligence: instead of stopping at a chart, SpaceForge proposes what to do next and shows the reasoning behind it.",
    sections: [
      {
        heading: "The Decision Feed",
        body: "Findings are converted into prioritised recommendations with the evidence, the affected segment and the expected impact attached to each one.",
        bullets: [
          "Ranked recommendations with supporting statistics",
          "Reasoning shown alongside every suggestion",
          "Shareable decision snapshots for stakeholders",
        ],
      },
      {
        heading: "Why explanations matter",
        body: "A recommendation you cannot audit is not usable in a business review. Every SpaceForge decision links back to the numbers that produced it.",
      },
    ],
    related: [
      { label: "AI CFO reporting", href: "/ai-cfo" },
      { label: "forecasting", href: "/forecasting" },
    ],
  },
  {
    slug: "ai-cfo",
    path: "/ai-cfo",
    title: "AI CFO Reporting — SpaceForge",
    description:
      "SpaceForge's executive reporting turns finance and operations data into board-ready summaries, KPI statements and PDF reports.",
    h1: "AI CFO — executive reporting in SpaceForge",
    intro:
      "SpaceForge's executive mode reads your financial and operational data and writes the summary a finance lead would prepare: what changed, why, and what to watch.",
    sections: [
      {
        heading: "Executive briefings",
        body: "A structured briefing covering headline KPIs, movement against the prior period, risks surfaced by the data and the decisions waiting on you.",
        bullets: [
          "KPI statement with period-over-period movement",
          "Plain-English commentary, no jargon or model names",
          "PDF export for board and investor updates",
        ],
      },
      {
        heading: "Built for Indian business stacks too",
        body: "Data can arrive from Tally, Zoho Books, Busy and Vyapar exports as well as generic spreadsheets, so finance teams do not need to reshape files first.",
      },
    ],
    related: [
      { label: "decision intelligence", href: "/decision-intelligence" },
      { label: "the SpaceForge platform", href: "/platform" },
    ],
  },
];

export const getFeaturePage = (slug?: string) =>
  FEATURE_PAGES.find((p) => p.slug === slug);
