import { creditUsage } from "../src/lib/billingUsage";
let fail = 0; const eq = (n: string, a: unknown, b: unknown) => { const ok = JSON.stringify(a) === JSON.stringify(b); console.log(ok ? "PASS" : "FAIL", n); if (!ok) { fail++; console.log(a, b); } };
eq("40 of 50 left → 10 used, 20%", creditUsage(40, 50), { used: 10, remaining: 40, pct: 20, state: "ok" });
eq("zero limit shows no percentage", creditUsage(5, 0).pct, null);
eq("null limit unknown", creditUsage(5, null).state, "unknown");
eq("over-balance never negative", creditUsage(80, 50).used, 0);
eq("95% critical", creditUsage(2, 40).state, "critical");
process.exit(fail ? 1 : 0);
