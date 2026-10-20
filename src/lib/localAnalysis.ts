/**
 * Deterministic local analysis helpers.
 * Pure functions with no external imports so they can be unit-tested
 * directly (bun scripts/verify-local-analysis.ts) and reused by any
 * component that needs honest, locally-computed fallback statistics.
 */

/** Pearson correlation coefficient. Returns null when it cannot be computed. */
export function pearson(xs: number[], ys: number[]): number | null {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return null;
  const x = xs.slice(0, n);
  const y = ys.slice(0, n);
  const meanX = x.reduce((s, v) => s + v, 0) / n;
  const meanY = y.reduce((s, v) => s + v, 0) / n;
  let num = 0, denX = 0, denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  if (den === 0) return null;
  return num / den;
}

export interface IqrOutlierResult {
  count: number;
  lowerBound: number;
  upperBound: number;
}

/** IQR-based outlier bounds and count. Returns null with fewer than 4 values. */
export function iqrOutliers(values: number[]): IqrOutlierResult | null {
  if (values.length < 4) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const q = (p: number) => {
    const idx = (p / 100) * (sorted.length - 1);
    const lo = Math.floor(idx);
    const frac = idx - lo;
    if (lo + 1 >= sorted.length) return sorted[lo];
    return sorted[lo] + frac * (sorted[lo + 1] - sorted[lo]);
  };
  const q1 = q(25);
  const q3 = q(75);
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;
  const count = values.filter((v) => v < lowerBound || v > upperBound).length;
  return { count, lowerBound, upperBound };
}

export interface LinearTrendResult {
  direction: "increasing" | "decreasing" | "flat";
  slopePerStep: number;
}

/** Least-squares slope over the row order. Flat when |slope| is negligible. */
export function linearTrend(values: number[]): LinearTrendResult | null {
  const n = values.length;
  if (n < 3) return null;
  const meanX = (n - 1) / 2;
  const meanY = values.reduce((s, v) => s + v, 0) / n;
  let num = 0, den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - meanX) * (values[i] - meanY);
    den += (i - meanX) ** 2;
  }
  if (den === 0) return null;
  const slope = num / den;
  const scale = Math.abs(meanY) || 1;
  const rel = Math.abs(slope) / scale;
  return {
    direction: rel < 0.001 ? "flat" : slope > 0 ? "increasing" : "decreasing",
    slopePerStep: slope,
  };
}

/** Extract finite numeric values for a column from row objects. */
export function numericValues(
  data: Record<string, unknown>[],
  column: string
): number[] {
  const out: number[] = [];
  for (const row of data) {
    const raw = row[column];
    if (raw === null || raw === undefined || raw === "") continue; // missing, not zero
    const v = Number(raw);
    if (Number.isFinite(v)) out.push(v);
  }
  return out;
}
