import { Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Loader2, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import { useRazorpay } from "@/hooks/useRazorpay";
import { DEFAULT_PLANS, PRO_PRICE_USD, fetchPlans, fetchPlanUsage, planFeatureRows, type Plan } from "@/lib/planLimits";

function PlanLimits({ plan }: { plan: Plan }) {
  return (
    <ul className="mt-8 space-y-3 border-t border-border pt-6 text-sm">
      {planFeatureRows(plan).map((row) => (
        <li key={row.name} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-muted-foreground">
            {row.included ? <Check className="h-4 w-4 text-foreground" aria-hidden="true" /> : <Minus className="h-4 w-4" aria-hidden="true" />}
            {row.label}
          </span>
          <span className={`tabular-nums ${row.included ? "font-medium text-foreground" : "text-muted-foreground"}`}>{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

const Pricing = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { subscribePro, phase, error } = useRazorpay();

  const plans = useQuery({ queryKey: ["plans"], queryFn: fetchPlans, staleTime: 5 * 60_000 });
  const mine = useQuery({ queryKey: ["plan-usage", user?.id], queryFn: fetchPlanUsage, enabled: Boolean(user), retry: false });
  const shown = plans.data ?? DEFAULT_PLANS;
  const isPro = phase === "active" || mine.data?.plan.id === "pro";
  const busy = phase === "starting" || phase === "paying" || phase === "confirming";

  const upgrade = () => {
    if (!user) { navigate("/auth"); return; }
    void subscribePro();
  };

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Pricing — SpaceForge | Free and Pro plans"
        description={`SpaceForge is free to start. Pro is $${PRO_PRICE_USD} a month: 50 datasets, 100,000 rows per dataset, 500 AI credits a month, unlimited dashboards, 25 share links and PDF export.`}
      />
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-5 pb-24 pt-32 sm:px-8">
        <header className="max-w-2xl">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Pricing</p>
          <h1 className="sf-display mt-4 text-4xl text-foreground sm:text-5xl">Start free. Upgrade when you outgrow it.</h1>
          <p className="mt-4 text-muted-foreground">Two plans. Pro is billed monthly in US dollars and can be cancelled at any time from Settings.</p>
        </header>

        {plans.isError && (
          <p role="status" className="mt-8 rounded-md border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            Live plan details could not be loaded, so the standard limits are shown.
          </p>
        )}

        <section className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2" aria-busy={plans.isLoading}>
          <article className="flex flex-col bg-card p-7" aria-labelledby="plan-free">
            <h2 id="plan-free" className="text-lg font-semibold text-foreground">Free</h2>
            <p className="mt-4 text-4xl font-semibold text-foreground tabular-nums">$0</p>
            <p className="mt-2 text-sm text-muted-foreground">For trying SpaceForge on your own data.</p>
            <PlanLimits plan={shown.free} />
            <div className="mt-auto pt-8">
              {user && !isPro && !mine.isLoading ? (
                <Button variant="outline" className="w-full" disabled>Your current plan</Button>
              ) : (
                <Button asChild variant="outline" className="w-full"><Link to={user ? "/overview" : "/auth"}>{user ? "Open workspace" : "Start free"}</Link></Button>
              )}
            </div>
          </article>

          <article className="flex flex-col bg-card p-7" aria-labelledby="plan-pro">
            <h2 id="plan-pro" className="text-lg font-semibold text-foreground">Pro</h2>
            <p className="mt-4 text-4xl font-semibold text-foreground tabular-nums">
              ${PRO_PRICE_USD}<span className="text-base font-normal text-muted-foreground"> / month</span>
            </p>
            <p className="mt-2 text-sm text-muted-foreground">For teams that report from larger files every week.</p>
            <PlanLimits plan={shown.pro} />
            <div className="mt-auto pt-8">
              {isPro ? (
                <>
                  <Button className="w-full" disabled>Your current plan</Button>
                  <p className="mt-3 text-center text-sm text-muted-foreground"><Link to="/billing" className="underline underline-offset-4">Manage or cancel in Settings</Link></p>
                </>
              ) : (
                <Button className="w-full" onClick={upgrade} disabled={busy || (Boolean(user) && mine.isLoading)}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  {phase === "starting" ? "Opening checkout…" : phase === "confirming" ? "Confirming payment…" : user ? "Upgrade to Pro" : "Sign in to upgrade"}
                  {!busy && <ArrowRight className="h-4 w-4" />}
                </Button>
              )}
              <div aria-live="polite">
                {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
                {phase === "confirming" && <p className="mt-3 text-sm text-muted-foreground">Payment received. Waiting for confirmation from the payment provider…</p>}
                {phase === "active" && <p className="mt-3 text-sm text-foreground">Pro is now active on your account.</p>}
                {phase === "waiting" && <p className="mt-3 text-sm text-muted-foreground">Your payment was received and is still being confirmed. Pro switches on automatically, usually within a few minutes; check Settings shortly.</p>}
              </div>
            </div>
          </article>
        </section>

        <section className="mt-12 grid gap-8 text-sm sm:grid-cols-3" aria-label="Billing details">
          <div><h3 className="font-medium text-foreground">Renews monthly</h3><p className="mt-2 text-muted-foreground">Pro is charged ${PRO_PRICE_USD} every month until you cancel.</p></div>
          <div><h3 className="font-medium text-foreground">Cancel any time</h3><p className="mt-2 text-muted-foreground">Cancel in Settings. Pro stays on until the end of the month you paid for.</p></div>
          <div><h3 className="font-medium text-foreground">Limits are enforced fairly</h3><p className="mt-2 text-muted-foreground">AI credits reset on the first of each month. Uploading and building dashboards never uses credits.</p></div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Pricing;
