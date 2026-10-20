/** Pure helper: usage figures from server-authoritative credit balance. */
export function creditUsage(balance: number | null | undefined, included: number | null | undefined) {
  if (included == null || balance == null) return { used: null, remaining: balance ?? null, pct: null, state: "unknown" as const };
  if (included <= 0) return { used: null, remaining: balance, pct: null, state: "no-limit" as const };
  const used = Math.max(0, included - balance);
  const pct = Math.min(100, Math.round((used / included) * 100));
  return { used, remaining: balance, pct, state: pct >= 90 ? ("critical" as const) : pct >= 75 ? ("warning" as const) : ("ok" as const) };
}

