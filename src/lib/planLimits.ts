// Plan limits on the screen side. The server and database enforce them; this module
// only turns a refusal into the upgrade dialog and shows current usage.
import { supabase } from "@/integrations/supabase/client";

export type LimitName = "monthly_ai_credits" | "max_datasets" | "max_rows" | "max_dashboards" | "max_share_links" | "pdf_export";
export interface Plan { id: string; max_datasets: number | null; max_rows: number | null; monthly_ai_credits: number | null; max_dashboards: number | null; max_share_links: number | null; pdf_export: boolean }
export interface PlanUsage {
  /** Set by the server from the roles list; never decided in the browser. */
  is_admin?: boolean;
  plan: Plan;
  subscription: { plan_id: string; status: string; period_end: string | null } | null;
  period_start: string; period_end: string;
  usage: { ai_credits_used: number; datasets: number; dashboards: number; share_links: number };
}
export interface LimitHit { limit: LimitName; max: number | null; plan: string; used?: number }

export const LIMIT_EVENT = "spaceforge:plan-limit";
export const LIMIT_LABEL: Record<LimitName, string> = {
  monthly_ai_credits: "Monthly AI credits", max_datasets: "Saved datasets", max_rows: "Rows per dataset",
  max_dashboards: "Dashboards", max_share_links: "Share links", pdf_export: "PDF export",
};
const planName = (id: string) => id ? id.charAt(0).toUpperCase() + id.slice(1) : "Free";

/** One sentence naming the limit that was reached. */
export function limitMessage(hit: LimitHit): string {
  const plan = planName(hit.plan), max = hit.max?.toLocaleString();
  switch (hit.limit) {
    case "monthly_ai_credits": return `You've used all ${max} AI credits included in the ${plan} plan this month.`;
    case "max_datasets": return `The ${plan} plan stores up to ${max} datasets. Remove one or upgrade to add more.`;
    case "max_rows": return `The ${plan} plan allows up to ${max} rows in a dataset. This file has more.`;
    case "max_dashboards": return `The ${plan} plan includes ${max} dashboards. Remove one or upgrade to create more.`;
    case "max_share_links": return `The ${plan} plan includes ${max} active share ${hit.max === 1 ? "link" : "links"}. Turn one off or upgrade to share more.`;
    case "pdf_export": return `PDF export is not included in the ${plan} plan.`;
  }
}

const NAMES = Object.keys(LIMIT_LABEL);
/** Reads a server refusal ({code, limit, max, plan}) or a database PLAN_LIMIT error message. */
export function limitFromResponse(data: unknown): LimitHit | null {
  if (typeof data === "string") {
    const m = /PLAN_LIMIT:([a-z_]+):(\d+):([a-z0-9_-]+)/i.exec(data);
    return m && NAMES.includes(m[1]) ? { limit: m[1] as LimitName, max: Number(m[2]), plan: m[3] } : null;
  }
  if (!data || typeof data !== "object") return null;
  const top = data as Record<string, unknown>;
  const body = (top.code ? top : (top.diagnostics as Record<string, unknown> | undefined)) ?? top;
  if (body.code !== "PLAN_LIMIT" && body.code !== "INSUFFICIENT_CREDITS") return typeof top.message === "string" ? limitFromResponse(top.message) : null;
  const limit = body.code === "INSUFFICIENT_CREDITS" ? "monthly_ai_credits" : String(body.limit);
  if (!NAMES.includes(limit)) return null;
  return { limit: limit as LimitName, max: typeof body.max === "number" ? body.max : null, plan: typeof body.plan === "string" ? body.plan : "free", used: typeof body.used === "number" ? body.used : undefined };
}

/** Opens the upgrade dialog (mounted once in App). */
export function notifyPlanLimit(hit: LimitHit) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent<LimitHit>(LIMIT_EVENT, { detail: hit }));
}
/** Returns true and opens the dialog when `data` is a plan refusal. */
export function reportIfPlanLimit(data: unknown): boolean {
  const hit = limitFromResponse(data);
  if (hit) notifyPlanLimit(hit);
  return Boolean(hit);
}

/** Fired after every AI request so anything showing credits reloads them from the server. */
export const AI_USED_EVENT = "spaceforge:ai-used";
export function notifyAiUsed() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(AI_USED_EVENT));
}
/** What the AI Credits box shows; a plan without a monthly cap (admin) is unlimited. */
export function creditMeter(u: PlanUsage): { unlimited: boolean; used: number; max: number; remaining: number; pct: number; low: boolean } {
  const max = u.plan.monthly_ai_credits, used = Math.max(0, u.usage.ai_credits_used);
  if (u.is_admin || max === null) return { unlimited: true, used, max: 0, remaining: 0, pct: 100, low: false };
  const remaining = Math.max(0, max - used), pct = max > 0 ? Math.round((remaining / max) * 100) : 0;
  return { unlimited: false, used, max, remaining, pct, low: pct < 20 };
}

let cached: PlanUsage | null = null;
export const getCachedPlanUsage = () => cached;
export const clearPlanUsage = () => { cached = null; };
/** The signed-in account's plan and usage, from the server. */
export async function fetchPlanUsage(): Promise<PlanUsage> {
  const { data, error } = await supabase.functions.invoke("plan-usage", { body: {} });
  if (error || !data?.success || !data.data?.plan) throw new Error(data?.error ?? error?.message ?? "Your plan could not be loaded.");
  cached = data.data as PlanUsage;
  return cached;
}

let freePlan: Plan | null = null;
/** The public free plan, used for visitors without an account. */
export async function fetchFreePlan(): Promise<Plan | null> {
  if (freePlan) return freePlan;
  const { data } = await supabase.from("plans").select("*").eq("id", "free").maybeSingle();
  if (data) freePlan = data as Plan;
  return freePlan;
}
/** The plan the screen should assume: the account's, else the free plan once loaded, else unknown. */
export const currentPlan = (): Plan | null => cached?.plan ?? freePlan;

/** True when one more browser dashboard would exceed the plan (null max = unlimited, unknown plan = allowed). */
export function dashboardLimitReached(plan: Plan | null, existing: number): boolean {
  return Boolean(plan && plan.max_dashboards !== null && existing >= plan.max_dashboards);
}

/** Rows shown in Settings: what is used against what the plan allows. */
export function usageRows(u: PlanUsage): { name: LimitName; label: string; used: number | null; max: number | null; text: string }[] {
  const row = (name: LimitName, used: number | null, max: number | null, text: string) => ({ name, label: LIMIT_LABEL[name], used, max, text });
  const of = (used: number, max: number | null) => max === null ? `${used.toLocaleString()} used · unlimited` : `${used.toLocaleString()} of ${max.toLocaleString()}`;
  return [
    row("monthly_ai_credits", u.usage.ai_credits_used, u.plan.monthly_ai_credits, of(u.usage.ai_credits_used, u.plan.monthly_ai_credits)),
    row("max_datasets", u.usage.datasets, u.plan.max_datasets, of(u.usage.datasets, u.plan.max_datasets)),
    row("max_dashboards", u.usage.dashboards, u.plan.max_dashboards, of(u.usage.dashboards, u.plan.max_dashboards)),
    row("max_share_links", u.usage.share_links, u.plan.max_share_links, of(u.usage.share_links, u.plan.max_share_links)),
    row("max_rows", null, u.plan.max_rows, u.plan.max_rows === null ? "Unlimited" : `Up to ${u.plan.max_rows.toLocaleString()}`),
    row("pdf_export", null, null, u.plan.pdf_export ? "Included" : "Not included"),
  ];
}

/** Pro is billed monthly in Indian rupees; the server holds the charged amount (supabase/functions/_shared/razorpaySubscription.ts). */
export const PRO_PRICE_INR = 999;
/** The limits used when the plans table cannot be read, so Pricing never shows blanks. */
export const DEFAULT_PLANS: Record<"free" | "pro", Plan> = {
  free: { id: "free", max_datasets: 3, max_rows: 10000, monthly_ai_credits: 20, max_dashboards: 3, max_share_links: 1, pdf_export: false },
  pro: { id: "pro", max_datasets: 50, max_rows: 100000, monthly_ai_credits: 500, max_dashboards: null, max_share_links: 25, pdf_export: true },
};
/** What a plan includes, as shown on the Pricing page. */
export function planFeatureRows(plan: Plan): { name: LimitName; label: string; value: string; included: boolean }[] {
  const n = (v: number | null) => (v === null ? "Unlimited" : v.toLocaleString());
  return [
    { name: "max_datasets", label: "Saved datasets", value: n(plan.max_datasets), included: true },
    { name: "max_rows", label: "Rows per dataset", value: plan.max_rows === null ? "Unlimited" : `Up to ${n(plan.max_rows)}`, included: true },
    { name: "monthly_ai_credits", label: "AI credits per month", value: n(plan.monthly_ai_credits), included: true },
    { name: "max_dashboards", label: "Dashboards", value: n(plan.max_dashboards), included: true },
    { name: "max_share_links", label: "Share links", value: n(plan.max_share_links), included: true },
    { name: "pdf_export", label: "PDF export", value: plan.pdf_export ? "Included" : "Not included", included: plan.pdf_export },
  ];
}
/** Both public plans, from the database. */
export async function fetchPlans(): Promise<Record<"free" | "pro", Plan>> {
  const { data, error } = await supabase.from("plans").select("*").in("id", ["free", "pro"]);
  if (error) throw new Error(error.message);
  const by = Object.fromEntries((data ?? []).map((p) => [p.id, p as Plan]));
  if (!by.free || !by.pro) throw new Error("Plans are missing");
  return { free: by.free, pro: by.pro };
}
