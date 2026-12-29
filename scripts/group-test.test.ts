import { describe, expect, test } from "bun:test";
import { compareGroups, incompleteBeta } from "../src/lib/groupTest";

const rows = (a: number[], b: number[], c: number[] = []) => [...a.map(v => ({ g: "A", v })), ...b.map(v => ({ g: "B", v })), ...c.map(v => ({ g: "C", v }))];

describe("group comparison", () => {
  test("incomplete beta matches known values", () => {
    expect(incompleteBeta(0.5, 2, 2)).toBeCloseTo(0.5, 6);
    expect(incompleteBeta(0.3, 1, 1)).toBeCloseTo(0.3, 6);
  });
  test("Welch t-test matches a reference result", () => {
    // Reference (scipy ttest_ind equal_var=False): t = -3.0, p = 0.01707
    const r = compareGroups(rows([1, 2, 3, 4, 5], [4, 5, 6, 7, 8]), "v", "g");
    if (!r.ok) throw new Error(r.error);
    expect(r.test.method).toBe("Welch t-test");
    expect(Math.abs(r.test.statistic)).toBeCloseTo(3, 6);
    expect(r.test.pValue).toBeCloseTo(0.01707, 4);
    expect(r.test.clear).toBe(true);
    expect(r.test.groups[0].name).toBe("B");
  });
  test("identical groups show no clear difference", () => {
    const r = compareGroups(rows([1, 2, 3, 4], [1, 2, 3, 4]), "v", "g");
    expect(r.ok && r.test.pValue).toBeCloseTo(1, 6);
    expect(r.ok && r.test.clear).toBe(false);
  });
  test("three groups use analysis of variance", () => {
    // Reference (scipy f_oneway): F = 27, p = 0.001
    const r = compareGroups(rows([1, 2, 3], [4, 5, 6], [7, 8, 9]), "v", "g");
    if (!r.ok) throw new Error(r.error);
    expect(r.test.method).toBe("One-way ANOVA");
    expect(r.test.statistic).toBeCloseTo(27, 6);
    expect(r.test.pValue).toBeCloseTo(0.001, 4);
  });
  test("blank and text values are skipped, too many groups refused", () => {
    const r = compareGroups([...rows([1, 2, 3], [5, 6, 7]), { g: "A", v: "n/a" }, { g: "", v: 4 }], "v", "g");
    expect(r.ok && r.test.skipped).toBe(2);
    const many = compareGroups(Array.from({ length: 40 }, (_, i) => ({ g: `g${i % 20}`, v: i })), "v", "g");
    expect(many.ok).toBe(false);
  });
});
