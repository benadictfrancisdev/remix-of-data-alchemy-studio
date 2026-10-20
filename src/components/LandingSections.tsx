import { ArrowRight, Lock, ShieldCheck, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">{children}</p>
);
const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="sf-display text-foreground text-[clamp(2rem,4.2vw,3.25rem)] mt-4 max-w-3xl">{children}</h2>
);
const Section = ({ id, children, className = "" }: { id?: string; children: React.ReactNode; className?: string }) => (
  <section id={id} className={`border-t border-border py-20 md:py-28 ${className}`}>
    <div className="container mx-auto px-5 sm:px-6 max-w-6xl">{children}</div>
  </section>
);

const sources = ["Excel", "CSV", "Google Sheets", "JSON", "PDF tables", "Tally Prime", "Zoho Books", "Vyapar", "Busy"];

export default function LandingSections() {
  return (
    <>
      {/* Capability strip */}
      <div className="border-t border-border">
        <div className="container mx-auto px-5 sm:px-6 max-w-6xl py-6 flex flex-wrap items-center gap-x-8 gap-y-3">
          <span className="text-sm text-muted-foreground">Works with</span>
          {sources.map((s) => (
            <span key={s} className="text-sm font-medium text-foreground/80">{s}</span>
          ))}
        </div>
      </div>

      {/* Product overview */}
      <Section id="features">
        <div className="grid lg:grid-cols-[1fr_1.3fr] gap-12 items-center">
          <div>
            <Eyebrow>The product</Eyebrow>
            <H2>One place from spreadsheet to answer.</H2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-md">
              Upload a file and SpaceForge profiles every column, flags gaps and duplicates, and keeps a cleaned copy alongside the original so you always know which one you are looking at.
            </p>
          </div>
          <figure className="rounded-lg border border-border bg-card p-2">
            <img
              src="/spaceforge-spreadsheet-to-insights.jpg"
              alt="SpaceForge turning a spreadsheet into a dashboard"
              loading="lazy"
              className="w-full rounded-md aspect-[16/10] object-cover object-top grayscale invert opacity-90"
            />
          </figure>
        </div>
      </Section>

      {/* Workflow */}
      <Section id="how-it-works">
        <Eyebrow>How it works</Eyebrow>
        <H2>Five steps. No setup.</H2>
        <ol className="mt-14 grid md:grid-cols-5 border-t border-border">
          {[
            ["Bring in data", "Upload a file or connect an accounting tool."],
            ["Understand", "See column types, missing values and data quality."],
            ["Analyze", "Ask a question or open a ready-made analysis."],
            ["Inspect findings", "Check the numbers, the charts and how they were worked out."],
            ["Save & share", "Build a dashboard, export a report or share a link."],
          ].map(([t, d], i) => (
            <li key={t} className="py-8 md:pr-6 border-b md:border-b-0 md:border-r last:border-0 border-border md:pl-6 first:md:pl-0">
              <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              <h3 className="mt-3 text-lg font-semibold text-foreground">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* AI questions */}
      <Section>
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <Eyebrow>Ask in plain English</Eyebrow>
            <H2>Questions in. Short, grounded answers out.</H2>
            <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-md">
              Numbers are calculated in your browser first. The assistant only sees summaries, not your rows, and every answer says what it was based on.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="rounded-md border border-border bg-background px-4 py-3 text-foreground">
              Which region had the biggest drop in sales last quarter?
            </div>
            <div className="mt-5 space-y-3 text-sm">
              <p className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Example answer format</p>
              <p className="text-foreground leading-relaxed">A direct answer comes first, followed by the figures behind it, a chart where useful, and any caveats about missing data or sampling.</p>
              <div className="flex flex-wrap gap-2 pt-2">
                {["Show by month", "Compare with last year", "Why did it drop?"].map((q) => (
                  <span key={q} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{q}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Analytics, decisions, dashboards */}
      <Section>
        <Eyebrow>Go deeper when you need to</Eyebrow>
        <H2>Analytics, decisions and dashboards.</H2>
        <div className="mt-14 grid md:grid-cols-3 gap-px bg-border border border-border rounded-lg overflow-hidden">
          {[
            ["Analytics", "Trends, comparisons, distributions and correlations on the dataset you have open.", "/analytics"],
            ["Decisions", "Unusual changes, forecasts and suggested next steps, each with the data behind it.", "/decisions"],
            ["Dashboards & reports", "Pin charts into a dashboard, export a PDF or share a read-only link.", "/dashboards"],
          ].map(([t, d, to]) => (
            <Link key={t} to={to} className="group bg-card p-8 hover:bg-secondary transition-colors">
              <h3 className="text-xl font-semibold text-foreground">{t}</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{d}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                Open <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {/* Privacy */}
      <Section>
        <div className="grid lg:grid-cols-[1fr_1.2fr] gap-12">
          <div>
            <Eyebrow>Privacy</Eyebrow>
            <H2>Your raw data stays with you.</H2>
          </div>
          <ul className="space-y-8">
            {[
              [EyeOff, "Rows stay in your browser", "Files are read and analysed on your device. Only statistical summaries are sent for AI answers."],
              [ShieldCheck, "Sensitive fields flagged", "Emails, phone numbers and IDs are detected and can be masked before analysis."],
              [Lock, "Encrypted connections", "Saved connector credentials are encrypted before they are stored."],
            ].map(([Icon, t, d]) => {
              const I = Icon as typeof Lock;
              return (
                <li key={t as string} className="flex gap-4">
                  <I className="h-5 w-5 mt-1 text-foreground shrink-0" />
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{t as string}</h3>
                    <p className="mt-1 text-muted-foreground leading-relaxed">{d as string}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </Section>

      {/* Final CTA */}
      <Section className="text-center">
        <h2 className="sf-display text-foreground text-[clamp(2.25rem,5vw,4rem)] mx-auto max-w-3xl">See your business clearly.</h2>
        <p className="mt-5 text-lg text-muted-foreground">Start free. Upgrade when you need more.</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/auth" className="sf-btn-silver inline-flex items-center gap-2 h-12 px-6 rounded-md text-sm font-semibold">
            Get started <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/pricing" className="inline-flex items-center h-12 px-6 rounded-md text-sm font-semibold bg-secondary text-foreground border border-border hover:bg-muted">
            View pricing
          </Link>
        </div>
      </Section>
    </>
  );
}
