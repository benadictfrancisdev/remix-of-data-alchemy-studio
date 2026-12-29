// Compares the average of a number column between groups, entirely in the browser.
// Two groups use Welch's t-test; three or more use a one-way analysis of variance.
import type { Row } from "@/lib/queryEngine";

export interface GroupStat { name: string; n: number; mean: number; sd: number }
export interface GroupTest {
  groups: GroupStat[]; method: "Welch t-test" | "One-way ANOVA"; statistic: number; pValue: number;
  /** True when a difference this large would be unlikely (under 5%) if the groups were really the same. */
  clear: boolean; skipped: number;
}
export type GroupTestAttempt = { ok: true; test: GroupTest } | { ok: false; error: string };
export const MAX_GROUPS = 12;

const toNumber = (v: unknown): number | null => {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string" || !v.trim()) return null;
  const n = Number(v.replace(/[,\s]/g, ""));
  return Number.isFinite(n) ? n : null;
};

function logGamma(x: number): number {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
  let y = x, t = x + 5.5, s = 1.000000000190015;
  t -= (x + 0.5) * Math.log(t);
  for (const k of c) s += k / ++y;
  return -t + Math.log(2.5066282746310005 * s / x);
}
/** Regularized incomplete beta function I_x(a, b). */
export function incompleteBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  const cf = (x: number, a: number, b: number) => {
    const tiny = 1e-30; let c = 1, d = 1 - (a + b) * x / (a + 1); if (Math.abs(d) < tiny) d = tiny; d = 1 / d; let h = d;
    for (let m = 1; m <= 200; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((a + m2 - 1) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; h *= d * c;
      aa = -(a + m) * (a + b + m) * x / ((a + m2) * (a + m2 + 1));
      d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d;
      const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-10) break;
    }
    return h;
  };
  return x < (a + 1) / (a + b + 2) ? front * cf(x, a, b) / a : 1 - front * cf(1 - x, b, a) / b;
}

export function compareGroups(rows: Row[], valueColumn: string, groupColumn: string): GroupTestAttempt {
  const buckets = new Map<string, number[]>();
  let skipped = 0;
  for (const row of rows) {
    const value = toNumber(row[valueColumn]);
    const raw = row[groupColumn];
    const name = raw === null || raw === undefined ? "" : String(raw).trim();
    if (value === null || !name) { skipped++; continue; }
    const list = buckets.get(name); if (list) list.push(value); else buckets.set(name, [value]);
  }
  if (buckets.size > MAX_GROUPS) return { ok: false, error: `"${groupColumn}" has ${buckets.size} different values. Pick a column with ${MAX_GROUPS} groups or fewer.` };
  const groups: GroupStat[] = [...buckets].filter(([, v]) => v.length >= 2).map(([name, v]) => {
    const mean = v.reduce((s, x) => s + x, 0) / v.length;
    return { name, n: v.length, mean, sd: Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / (v.length - 1)) };
  }).sort((a, b) => b.mean - a.mean);
  if (groups.length < 2) return { ok: false, error: "At least two groups with two or more numbers each are needed to compare." };
  if (groups.every(g => g.sd === 0)) {
    const same = groups.every(g => g.mean === groups[0].mean);
    return { ok: true, test: { groups, method: groups.length === 2 ? "Welch t-test" : "One-way ANOVA", statistic: same ? 0 : Infinity, pValue: same ? 1 : 0, clear: !same, skipped } };
  }
  if (groups.length === 2) {
    const [a, b] = groups; const va = a.sd ** 2 / a.n, vb = b.sd ** 2 / b.n;
    const t = (a.mean - b.mean) / Math.sqrt(va + vb);
    const df = (va + vb) ** 2 / (va ** 2 / (a.n - 1) + vb ** 2 / (b.n - 1));
    const pValue = incompleteBeta(df / (df + t * t), df / 2, 0.5);
    return { ok: true, test: { groups, method: "Welch t-test", statistic: t, pValue, clear: pValue < 0.05, skipped } };
  }
  const total = groups.reduce((s, g) => s + g.n, 0);
  const grand = groups.reduce((s, g) => s + g.mean * g.n, 0) / total;
  const between = groups.reduce((s, g) => s + g.n * (g.mean - grand) ** 2, 0), within = groups.reduce((s, g) => s + (g.n - 1) * g.sd ** 2, 0);
  const d1 = groups.length - 1, d2 = total - groups.length;
  if (d2 <= 0 || within === 0) return { ok: false, error: "There are too few numbers in each group to compare." };
  const f = (between / d1) / (within / d2);
  const pValue = incompleteBeta(d2 / (d2 + d1 * f), d2 / 2, d1 / 2);
  return { ok: true, test: { groups, method: "One-way ANOVA", statistic: f, pValue, clear: pValue < 0.05, skipped } };
}
