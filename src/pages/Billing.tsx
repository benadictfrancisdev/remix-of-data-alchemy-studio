import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import PaymentHistory from "@/components/data-agent/PaymentHistory";
import SEO from "@/components/SEO";
import { creditUsage } from "@/lib/billingUsage";
import { usageRows, type PlanUsage } from "@/lib/planLimits";

interface Status {
  credits: { balance: number | null; monthly_credits: number | null; plan_slug: string | null; credits_reset_at?: string | null } | null;
  subscription: { status: string; starts_at: string | null; expires_at: string | null; plan: { name: string; slug: string } | null } | null;
  plan_usage?: PlanUsage | null;
}

const fmtDate = (d?: string | null) => (d ? new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "—");

export default function Billing() {
  const { user } = useAuth();
  const [data, setData] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true); setError(null);
    const { data: res, error: err } = await supabase.functions.invoke("razorpay-payment", { body: { action: "subscription-status", userId: user.id } });
    if (err || res?.error) setError(err?.message || res?.error || "Could not load your plan.");
    else setData(res as Status);
    setLoading(false);
  }, [user]);
  useEffect(() => { load(); }, [load]);

  const sub = data?.subscription;
  const planName = sub?.plan?.name || (data?.credits?.plan_slug ? data.credits.plan_slug.charAt(0).toUpperCase() + data.credits.plan_slug.slice(1) : null);
  const usage = creditUsage(data?.credits?.balance, data?.credits?.monthly_credits);
  const isAdmin = data?.credits?.plan_slug === "admin";

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 sm:px-8">
      <SEO title="Usage & Billing — SpaceForge" description="Manage your plan, usage and billing history." />
      <header className="border-b border-border pb-8">
        <h1 className="sf-display text-4xl text-foreground">Usage &amp; Billing</h1>
        <p className="mt-3 text-muted-foreground">Manage your plan, understand your usage, and review your billing history.</p>
      </header>

      {!user ? (
        <div className="py-16">
          <p className="text-foreground">Sign in to see your plan and billing history.</p>
          <Button asChild className="mt-5"><Link to="/auth">Sign in</Link></Button>
        </div>
      ) : (
        <>
          {error && (
            <div role="alert" className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-foreground">
              <span>Your plan could not be loaded: {error}</span>
              <Button variant="outline" size="sm" onClick={load}><RefreshCw className="h-4 w-4" />Retry</Button>
            </div>
          )}

          <section className="grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-2 mt-8" aria-busy={loading}>
            <div className="bg-card p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">Current plan</p>
              {loading && !data ? <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" /> : (
                <>
                  <p className="mt-3 text-3xl font-semibold text-foreground">{planName ?? "Unavailable"}</p>
                  <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                    <div><dt className="text-muted-foreground">Status</dt><dd className="mt-1 text-foreground capitalize">{sub?.status ?? (planName ? "Free plan" : "—")}</dd></div>
                    <div><dt className="text-muted-foreground">Started</dt><dd className="mt-1 text-foreground">{fmtDate(sub?.starts_at)}</dd></div>
                    <div><dt className="text-muted-foreground">Renews / expires</dt><dd className="mt-1 text-foreground">{fmtDate(sub?.expires_at)}</dd></div>
                  </dl>
                  <Button asChild className="mt-6"><Link to="/pricing">Manage plan <ArrowRight className="h-4 w-4" /></Link></Button>
                </>
              )}
            </div>
            <div className="bg-card p-6">
              <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">AI credits</p>
              {loading && !data ? <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" /> : isAdmin ? (
                <>
                  <p className="mt-3 text-3xl font-semibold text-foreground">Unlimited</p>
                  <p className="mt-3 text-sm text-muted-foreground">Admin accounts are never charged credits. All features are unlocked.</p>
                </>
              ) : (
                <>
                  <p className="mt-3 text-3xl font-semibold text-foreground tabular">
                    {usage.remaining ?? "—"}<span className="text-base font-normal text-muted-foreground"> remaining</span>
                  </p>
                  {usage.pct != null ? (
                    <>
                      <Progress value={usage.pct} className="mt-5 h-2" aria-label={`${usage.pct}% of included credits used`} />
                      <p className={`mt-3 text-sm ${usage.state === "critical" ? "text-destructive" : usage.state === "warning" ? "text-warning" : "text-muted-foreground"}`}>
                        {usage.used} of {data?.credits?.monthly_credits} included credits used
                      </p>
                    </>
                  ) : (
                    <p className="mt-3 text-sm text-muted-foreground">No included limit is set for this plan.</p>
                  )}
                  {data?.plan_usage?.period_end && <p className="mt-1 text-sm text-muted-foreground">Resets {fmtDate(data.plan_usage.period_end)}</p>}
                </>
              )}
            </div>
          </section>

          <section className="mt-12" aria-labelledby="usage-heading" aria-busy={loading}>
            <h2 id="usage-heading" className="text-xl font-semibold text-foreground">Current usage</h2>
            <p className="mt-2 text-sm text-muted-foreground">What your account has used against what your plan includes. These limits are enforced on our servers.</p>
            {loading && !data ? <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" /> : isAdmin ? (
              <p className="mt-4 text-sm text-muted-foreground">Admin accounts are not charged AI credits.</p>
            ) : data?.plan_usage ? (
              <ul className="mt-5 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
                {usageRows(data.plan_usage).map(row => {
                  const pct = row.used !== null && row.max ? Math.min(100, Math.round((row.used / row.max) * 100)) : null;
                  const full = row.used !== null && row.max !== null && row.used >= row.max;
                  return (
                    <li key={row.name} className="bg-card p-5">
                      <p className="text-sm text-muted-foreground">{row.label}</p>
                      <p className={`mt-2 text-lg font-medium tabular-nums ${full ? "text-destructive" : "text-foreground"}`}>{row.text}</p>
                      {pct !== null && <Progress value={pct} className="mt-3 h-1.5" aria-label={`${row.label}: ${pct}% used`} />}
                      {full && <p className="mt-2 text-xs text-destructive">Limit reached</p>}
                    </li>
                  );
                })}
              </ul>
            ) : !error ? (
              <p className="mt-4 text-sm text-muted-foreground">No usage to show yet.</p>
            ) : null}
            {data?.plan_usage && <p className="mt-3 text-xs text-muted-foreground">Dashboards counts those saved to your account; dashboards built in Dashboard Studio are kept in this browser and counted there.</p>}
          </section>

          <section className="mt-12">
            <h2 className="text-xl font-semibold text-foreground">Plan changes</h2>
            <p className="mt-2 text-sm text-muted-foreground">Upgrades are handled through secure checkout on the pricing page. Cancellations and refunds are available on each subscription below and ask for confirmation first.</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button asChild variant="outline"><Link to="/pricing">View plans</Link></Button>
            </div>
          </section>

          <section className="mt-12">
            <h2 className="mb-4 text-xl font-semibold text-foreground">Subscriptions &amp; payment history</h2>
            <PaymentHistory />
          </section>

          <p className="mt-10 text-xs text-muted-foreground">Payment methods are managed at checkout and are not stored by SpaceForge.</p>
        </>
      )}
    </div>
  );
}
