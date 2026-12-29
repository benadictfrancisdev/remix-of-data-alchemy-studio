import { useQuery } from "@tanstack/react-query";
import { ArrowRight, LayoutGrid, MessageSquareText, Upload, type LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PlanLimits from "@/components/pricing/PlanLimits";
import { DEFAULT_PLANS, PRO_PRICE_INR, fetchPlans } from "@/lib/planLimits";

const Heading = ({ title, sub }: { title: string; sub: string }) => (
  <div className="mx-auto max-w-2xl text-center">
    <h2 className="sf-display text-3xl text-foreground sm:text-4xl">{title}</h2>
    <p className="mt-3 text-base text-muted-foreground">{sub}</p>
  </div>
);
const Section = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <section id={id} data-scroll-reveal className="scroll-mt-24 py-20 md:py-28">
    <div className="container mx-auto max-w-6xl px-5 sm:px-6">{children}</div>
  </section>
);

const features: [LucideIcon, string, string][] = [
  [Upload, "Upload any spreadsheet", "Drop in a CSV, Excel or JSON file. Column types, row counts and gaps are detected for you, and your rows stay in your browser."],
  [LayoutGrid, "A dashboard in one click", "Get up to four key numbers and four charts calculated from every row, then edit, add or remove anything."],
  [MessageSquareText, "Ask in plain English", "Type a question and get the answer with the numbers behind it. Only summaries are used for AI answers, never your rows."],
];

export default function LandingSections() {
  const plans = useQuery({ queryKey: ["plans"], queryFn: fetchPlans, staleTime: 5 * 60_000 });
  const shown = plans.data ?? DEFAULT_PLANS;

  return (
    <>
      <Section id="features">
        <Heading title="From file to answers in three steps" sub="No setup, no formulas, no waiting." />
        <div className="mt-14 grid gap-4 md:grid-cols-3">
          {features.map(([Icon, title, text]) => (
            <article key={title} className="sf-gr-card p-7">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-secondary text-foreground">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl text-foreground">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section id="pricing">
        <Heading title="Pricing" sub="Start free. Upgrade when you outgrow it." />
        <div className="mx-auto mt-14 grid max-w-4xl gap-4 md:grid-cols-2" aria-busy={plans.isLoading}>
          <article className="sf-gr-card flex flex-col p-7" aria-labelledby="home-plan-free">
            <h3 id="home-plan-free" className="text-lg font-semibold text-foreground">Free</h3>
            <p className="mt-4 text-4xl font-semibold tabular-nums text-foreground">₹0</p>
            <p className="mt-2 text-sm text-muted-foreground">For trying SpaceForge on your own data.</p>
            <PlanLimits plan={shown.free} />
          </article>
          <article className="sf-gr-card flex flex-col p-7" aria-labelledby="home-plan-pro">
            <h3 id="home-plan-pro" className="text-lg font-semibold text-foreground">Pro</h3>
            <p className="mt-4 text-4xl font-semibold tabular-nums text-foreground">
              ₹{PRO_PRICE_INR}<span className="text-base font-normal text-muted-foreground"> / month</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">For teams that report from larger files every week.</p>
            <PlanLimits plan={shown.pro} />
            <div className="mt-auto pt-8">
              <Button asChild variant="outline" className="w-full"><Link to="/pricing">See Pro details <ArrowRight className="h-4 w-4" /></Link></Button>
            </div>
          </article>
        </div>
      </Section>
    </>
  );
}
