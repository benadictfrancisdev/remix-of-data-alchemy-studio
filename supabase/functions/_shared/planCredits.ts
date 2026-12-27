// Server-side plan enforcement shared by every AI function.
// Credits are checked and deducted in one atomic database call *before* the AI
// call, and given back if that call fails. Identity must come from a verified token.
// deno-lint-ignore-file no-explicit-any

export interface CreditCharge {
  allowed: boolean;
  plan: string;
  limit: number;
  used: number;
  cost: number;
  period_start?: string;
}

/** Atomic check-and-deduct. Returns null when the check itself could not run (fail closed). */
export async function chargeCredits(db: any, userId: string, cost: number, feature: string): Promise<CreditCharge | null> {
  const { data, error } = await db.rpc("consume_ai_credits", { _uid: userId, _cost: cost, _feature: feature });
  if (error || !data || typeof data.allowed !== "boolean") {
    console.error("[credits] charge failed", error?.message ?? "no result");
    return null;
  }
  return data as CreditCharge;
}

/** Gives back `amount` (default: the whole charge) to the month it was taken from. Never throws. */
export async function refundCredits(db: any, userId: string, charge: CreditCharge | null, feature: string, amount?: number): Promise<void> {
  if (!charge?.allowed) return;
  const cost = amount ?? charge.cost;
  if (cost <= 0) return;
  try {
    const { error } = await db.rpc("refund_ai_credits", { _uid: userId, _cost: cost, _feature: feature, _period: charge.period_start ?? null });
    if (error) console.error("[credits] refund failed", error.message);
  } catch (e) {
    console.error("[credits] refund failed", e instanceof Error ? e.message : e);
  }
}

/** 402 body for an exhausted monthly allowance. */
export function creditLimitBody(charge: CreditCharge) {
  return {
    success: false,
    ok: false,
    code: "INSUFFICIENT_CREDITS",
    limit: "monthly_ai_credits",
    max: charge.limit,
    used: charge.used,
    cost: charge.cost,
    plan: charge.plan,
    balance: Math.max(0, charge.limit - charge.used),
    error: `You've used ${charge.used} of ${charge.limit} AI credits this month on the ${charge.plan} plan. This action needs ${charge.cost}.`,
  };
}

export const CREDIT_CHECK_FAILED = { success: false, ok: false, code: "CREDIT_CHECK_FAILED", error: "Your AI credits could not be checked just now. Nothing was charged. Please try again." };

const LIMIT_LABEL: Record<string, string> = { max_datasets: "datasets", max_rows: "rows per dataset", max_dashboards: "dashboards", max_share_links: "share links" };

/** Reads the database's PLAN_LIMIT:<limit>:<max>:<plan> error, if this is one. */
export function planLimitBody(message: string | undefined | null) {
  const m = /PLAN_LIMIT:([a-z_]+):(\d+):([a-z0-9_-]+)/i.exec(message ?? "");
  if (!m) return null;
  const [, limit, max, plan] = m;
  return {
    success: false,
    code: "PLAN_LIMIT",
    limit,
    max: Number(max),
    plan,
    error: limit === "max_rows"
      ? `The ${plan} plan allows up to ${Number(max).toLocaleString("en-US")} rows per dataset.`
      : `The ${plan} plan allows ${Number(max).toLocaleString("en-US")} ${LIMIT_LABEL[limit] ?? limit}. Remove one or upgrade to add more.`,
  };
}
