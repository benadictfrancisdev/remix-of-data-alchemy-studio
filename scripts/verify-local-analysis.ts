/**
 * Offline regression checks for the deterministic local-analysis helpers.
 * Run with: bun scripts/verify-local-analysis.ts
 * No test runner dependency required — exits non-zero on failure.
 */
import { pearson, iqrOutliers, linearTrend, numericValues } from "../src/lib/localAnalysis";

let failures = 0;
function check(name: string, cond: boolean) {
  if (cond) {
    console.log(`ok   - ${name}`);
  } else {
    failures++;
    console.error(`FAIL - ${name}`);
  }
}

// pearson
check("pearson perfect positive", Math.abs((pearson([1, 2, 3, 4], [2, 4, 6, 8]) ?? 0) - 1) < 1e-9);
check("pearson perfect negative", Math.abs((pearson([1, 2, 3, 4], [8, 6, 4, 2]) ?? 0) + 1) < 1e-9);
check("pearson null for <3 points", pearson([1, 2], [1, 2]) === null);
check("pearson null for zero variance", pearson([5, 5, 5, 5], [1, 2, 3, 4]) === null);

// iqrOutliers
const base = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19];
const withOutlier = [...base, 1000];
const res = iqrOutliers(withOutlier);
check("iqr detects the injected outlier", res !== null && res.count === 1);
check("iqr no outliers in uniform data", (iqrOutliers(base)?.count ?? -1) === 0);
check("iqr null for tiny input", iqrOutliers([1, 2, 3]) === null);

// linearTrend
check("trend increasing", linearTrend([1, 2, 3, 4, 5])?.direction === "increasing");
check("trend decreasing", linearTrend([5, 4, 3, 2, 1])?.direction === "decreasing");
check("trend flat", linearTrend([7, 7, 7, 7, 7])?.direction === "flat");
check("trend null for tiny input", linearTrend([1, 2]) === null);

// numericValues
const rows = [{ a: "1" }, { a: 2 }, { a: "x" }, { a: null }, { a: 3.5 }];
const vals = numericValues(rows, "a");
check("numericValues keeps finite numbers only", vals.length === 3 && vals[0] === 1 && vals[2] === 3.5);

if (failures > 0) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll local-analysis checks passed");
