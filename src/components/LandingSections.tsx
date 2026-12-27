import { ArrowRight, Lock, ShieldCheck, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const Heading = ({ title, sub }: { title: string; sub: string }) => (
  <div className="mx-auto max-w-2xl text-center">
    <h2 className="sf-display text-3xl sm:text-4xl text-foreground">{title}</h2>
    <p className="mt-3 text-base text-muted-foreground">{sub}</p>
  </div>
);
const Section = ({ id, children }: { id?: string; children: React.ReactNode }) => (
  <section id={id} data-scroll-reveal className="py-20 md:py-28">
    <div className="container mx-auto px-5 sm:px-6 max-w-6xl">{children}</div>
  </section>
);
const TextLink = ({ to, children }: { to: string; children: React.ReactNode }) => (
  <Link to={to} className="group inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-foreground/80">
    {children} <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
  </Link>
);

const steps: [string, string][] = [
  ["Bring in data", "Upload a file or connect an accounting tool."],
  ["Understand", "See column types, missing values and data quality."],
  ["Analyze", "Ask a question or open a ready-made analysis."],
  ["Inspect findings", "Check the numbers, the charts and how they were worked out."],
  ["Save & share", "Build a dashboard, export a report or share a link."],
];

const destinations: [string, string, string][] = [
  ["Analytics", "Trends, comparisons, distributions and correlations on the dataset you have open.", "/analytics"],
  ["Decisions", "Unusual changes, forecasts and suggested next steps, each with the data behind it.", "/analytics/insights"],
  ["Dashboards & reports", "Pin charts into a dashboard, export a PDF or share a read-only link.", "/studio"],
];

const privacy: [typeof Lock, string, string][] = [
  [EyeOff, "Rows stay in your browser", "Files are read and analysed on your device. Only statistical summaries are sent for AI answers."],
  [ShieldCheck, "Sensitive fields flagged", "Emails, phone numbers and IDs are detected and can be masked before analysis."],
  [Lock, "Encrypted connections", "Saved connector credentials are encrypted before they are stored."],
];

export default function LandingSections() {
  return (
    <>
      <Section id="features">
        <Heading title="Everything you need to see your business clearly" sub="One workspace from spreadsheet to dashboard." />

        <div className="mt-14 grid gap-2 md:grid-cols-6">
          <article className="sf-gr-card md:col-span-6 grid items-center md:grid-cols-[1fr_1.15fr]">
            <div className="p-7 sm:p-9">
              <h3 className="text-2xl text-foreground">One place from spreadsheet to answer</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-w-md">
                Upload a file and SpaceForge profiles every column, flags gaps and duplicates, and keeps a cleaned copy alongside the original so you always know which one you are looking at.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <Button asChild variant="hero" size="sm"><Link to="/data-agent?demo=true&tab=upload">Try with sample data</Link></Button>
                <TextLink to="/docs">Read the docs</TextLink>
              </div>
            </div>
            <img
              src="/spaceforge-spreadsheet-to-insights.jpg"
              alt="SpaceForge turning a spreadsheet into a dashboard"
              loading="lazy"
              className="invert grayscale h-full w-full max-h-80 object-cover object-left-top border-t md:border-t-0 md:border-l border-border"
            />
          </article>

          <article className="sf-gr-card md:col-span-3 p-7 sm:p-9">
            <h3 className="text-2xl text-foreground">Ask in plain English</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Numbers are calculated in your browser first. The assistant only sees summaries, not your rows, and every answer says what it was based on.
            </p>
            <div className="mt-6 rounded-md border border-border bg-background px-4 py-3 text-sm text-foreground">
              Which region had the biggest drop in sales last quarter?
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Show by month", "Compare with last year", "Why did it drop?"].map((q) => (
                <span key={q} className="rounded-full border border-border bg-secondary px-3 py-1 text-xs text-muted-foreground">{q}</span>
              ))}
            </div>
          </article>

          <article id="how-it-works" className="sf-gr-card md:col-span-3 p-7 sm:p-9">
            <h3 className="text-2xl text-foreground">Five steps. No setup.</h3>
            <ol className="mt-5 space-y-2">
              {steps.map(([t, d], i) => (
                <li key={t} className="flex gap-4 rounded-md border border-border bg-background px-4 py-2.5">
                  <span className="font-mono text-xs text-muted-foreground pt-0.5">0{i + 1}</span>
                  <span className="text-sm"><span className="font-medium text-foreground">{t}</span> <span className="text-muted-foreground">— {d}</span></span>
                </li>
              ))}
            </ol>
          </article>

          {destinations.map(([t, d, to]) => (
            <Link key={t} to={to} className="sf-gr-card group md:col-span-2 p-7 sm:p-9">
              <h3 className="text-xl text-foreground">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                Open <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-10 text-center"><TextLink to="/pricing">See plans and pricing</TextLink></p>
      </Section>

      <Section>
        <Heading title="Your raw data stays with you" sub="Privacy is built into how SpaceForge reads and analyses your files." />
        <div className="mt-14 grid items-center gap-10 lg:grid-cols-2">
          <div className="sf-gr-frame">
            <ol className="sf-gr-frame-inner divide-y divide-border font-mono text-xs sm:text-sm">
              {[
                ["Your file", "read in your browser"],
                ["Statistics", "calculated on your device"],
                ["AI answers", "built from summaries only"],
              ].map(([a, b]) => (
                <li key={a} className="flex items-center justify-between gap-4 px-5 py-5">
                  <span className="text-foreground">{a}</span>
                  <span className="text-muted-foreground text-right">{b}</span>
                </li>
              ))}
            </ol>
          </div>
          <ul className="space-y-9 lg:pl-10">
            {privacy.map(([Icon, t, d]) => (
              <li key={t}>
                <h3 className="flex items-center gap-2.5 text-xl text-foreground"><Icon className="h-4 w-4 text-muted-foreground" />{t}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section>
        <div className="text-center">
          <h2 className="sf-display text-4xl sm:text-5xl text-foreground">See your business clearly.</h2>
          <p className="mt-4 text-base text-muted-foreground">Start free. Upgrade when you need more.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Button asChild variant="hero"><Link to="/auth">Get started <ArrowRight /></Link></Button>
            <Button asChild variant="outline"><Link to="/pricing">View pricing</Link></Button>
          </div>
        </div>
      </Section>
    </>
  );
}
