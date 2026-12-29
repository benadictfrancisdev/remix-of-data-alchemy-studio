import { expect, test, mock } from "bun:test";
mock.module("@/integrations/supabase/client", () => ({ supabase: {} }));
const { limitFromResponse, limitMessage, usageRows, dashboardLimitReached } = await import("../src/lib/planLimits");
const { planLimitBody, creditLimitBody } = await import("../supabase/functions/_shared/planCredits.ts");

const free = { id: "free", max_datasets: 3, max_rows: 10000, monthly_ai_credits: 20, max_dashboards: 3, max_share_links: 1, pdf_export: false };
const pro = { id: "pro", max_datasets: 50, max_rows: 100000, monthly_ai_credits: 500, max_dashboards: null, max_share_links: 25, pdf_export: true };

test("a database refusal names the limit, its maximum and the plan", () => {
  expect(planLimitBody("PLAN_LIMIT:max_datasets:3:free")).toMatchObject({ code: "PLAN_LIMIT", limit: "max_datasets", max: 3, plan: "free" });
  expect(planLimitBody("PLAN_LIMIT:max_rows:10000:free")?.error).toContain("10,000 rows");
  expect(planLimitBody("duplicate key value")).toBeNull();
  expect(limitFromResponse(planLimitBody("PLAN_LIMIT:max_share_links:1:free"))).toEqual({ limit: "max_share_links", max: 1, plan: "free", used: undefined });
  expect(limitFromResponse("new row: PLAN_LIMIT:max_dashboards:3:free")).toEqual({ limit: "max_dashboards", max: 3, plan: "free" });
});

test("an exhausted credit allowance becomes the monthly AI credits limit", () => {
  const body = creditLimitBody({ allowed: false, plan: "free", limit: 20, used: 20, cost: 1 });
  expect(body).toMatchObject({ code: "INSUFFICIENT_CREDITS", limit: "monthly_ai_credits", max: 20, balance: 0 });
  expect(limitFromResponse(body)).toMatchObject({ limit: "monthly_ai_credits", max: 20, plan: "free" });
  expect(limitFromResponse({ success: false, diagnostics: body })).toMatchObject({ limit: "monthly_ai_credits" });
  expect(limitFromResponse({ success: false, error: "AI failed" })).toBeNull();
});

test("the upgrade message names each limit", () => {
  expect(limitMessage({ limit: "max_datasets", max: 3, plan: "free" })).toContain("3 datasets");
  expect(limitMessage({ limit: "max_rows", max: 10000, plan: "free" })).toContain("10,000 rows");
  expect(limitMessage({ limit: "monthly_ai_credits", max: 20, plan: "free" })).toContain("20 AI credits");
  expect(limitMessage({ limit: "max_share_links", max: 1, plan: "free" })).toContain("1 active share link.");
  expect(limitMessage({ limit: "pdf_export", max: null, plan: "free" })).toContain("PDF export");
});

test("free and pro limits: 3 dashboards on free, unlimited on pro", () => {
  expect(dashboardLimitReached(free, 2)).toBe(false);
  expect(dashboardLimitReached(free, 3)).toBe(true);
  expect(dashboardLimitReached(pro, 500)).toBe(false);
  expect(dashboardLimitReached(null, 99)).toBe(false);
});

test("Settings shows usage against the plan", () => {
  const rows = usageRows({ plan: free, subscription: null, period_start: "2026-12-01", period_end: "2027-01-01", usage: { ai_credits_used: 7, datasets: 3, dashboards: 0, share_links: 1 } });
  expect(rows.map(r => r.text)).toEqual(["7 of 20", "3 of 3", "0 of 3", "1 of 1", "Up to 10,000", "Not included"]);
  const proRows = usageRows({ plan: pro, subscription: null, period_start: "", period_end: "", usage: { ai_credits_used: 0, datasets: 4, dashboards: 9, share_links: 0 } });
  expect(proRows[2].text).toBe("9 used · unlimited");
  expect(proRows[5].text).toBe("Included");
});

test("AI Credits box: used and remaining come from the plan record", async () => {
  const { creditMeter } = await import("../src/lib/planLimits");
  const usage = (used: number) => ({ ai_credits_used: used, datasets: 0, dashboards: 0, share_links: 0 });
  const base = { subscription: null, period_start: "", period_end: "" };
  expect(creditMeter({ ...base, plan: free, usage: usage(0) })).toMatchObject({ used: 0, remaining: 20, pct: 100, low: false, unlimited: false });
  expect(creditMeter({ ...base, plan: free, usage: usage(1) })).toMatchObject({ used: 1, remaining: 19, pct: 95 });
  expect(creditMeter({ ...base, plan: free, usage: usage(17) })).toMatchObject({ remaining: 3, low: true });
  expect(creditMeter({ ...base, plan: free, usage: usage(25) })).toMatchObject({ remaining: 0, pct: 0 });
  expect(creditMeter({ ...base, plan: pro, usage: usage(100) })).toMatchObject({ used: 100, remaining: 400 });
  expect(creditMeter({ ...base, is_admin: true, plan: { ...pro, monthly_ai_credits: null }, usage: usage(9) }).unlimited).toBe(true);
});
