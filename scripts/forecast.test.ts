import { describe, expect, test } from "bun:test";
import { inferFields } from "../src/lib/queryEngine";
import { fitLine, forecastColumn, MIN_FORECAST_POINTS } from "../src/lib/forecast";
import { measureLinks, scoreDashboard } from "../src/lib/powerbiLocal";

const monthly = (values: number[], skip: number[] = []) => {
  const rows: Record<string, unknown>[] = [];
  let m = 0;
  for (const v of values) {
    while (skip.includes(m)) m++;
    // Two rows per month: the forecast works on monthly totals.
    rows.push({ Date: `2024-${String(m + 1).padStart(2, "0")}-05`, Sales: v / 2, Region: "A" }, { Date: `2024-${String(m + 1).padStart(2, "0")}-20`, Sales: v / 2, Region: "B" });
    m++;
  }
  return rows;
};
const fieldsOf = (rows: Record<string, unknown>[]) => inferFields(Object.keys(rows[0]), rows);

describe("local forecast", () => {
  test("a straight monthly line is continued exactly, with no spread", () => {
    const rows = monthly([100, 110, 120, 130, 140, 150]);
    const res = forecastColumn(rows, fieldsOf(rows), "Sales", 3);
    if (res.ok === false) throw new Error(res.error);
    expect(res.forecast.basis).toBe("month");
    expect(res.forecast.points.map(p => p.period)).toEqual(["2024-07", "2024-08", "2024-09"]);
    expect(res.forecast.points.map(p => p.value)).toEqual([160, 170, 180]);
    expect(res.forecast.points[0].lower).toBe(160);
    expect(res.forecast.points[0].upper).toBe(160);
    expect(res.forecast.fit).toBe(1);
    expect(res.forecast.direction).toBe("up");
    expect(res.forecast.changePercent).toBe(20);
  });

  test("a missing month counts as a gap in time, not as the next step", () => {
    // Months 1,2,3,5,6,7 on the line y = 100 + 10 * monthNumber.
    const rows = monthly([100, 110, 120, 140, 150, 160], [3]);
    const res = forecastColumn(rows, fieldsOf(rows), "Sales", 1);
    if (res.ok === false) throw new Error(res.error);
    expect(res.forecast.points[0]).toMatchObject({ period: "2024-08", value: 170 });
  });

  test("noisy data gets a range around the projection and flags far-off periods", () => {
    const rows = monthly([100, 104, 99, 103, 101, 300, 102, 98, 100, 103, 99, 101]);
    const res = forecastColumn(rows, fieldsOf(rows), "Sales", 2);
    if (res.ok === false) throw new Error(res.error);
    const p = res.forecast.points[0];
    expect(p.lower).toBeLessThan(p.value);
    expect(p.upper).toBeGreaterThan(p.value);
    expect(res.forecast.fit).toBeLessThan(0.5);
    expect(res.forecast.unusual.map(u => u.label)).toEqual(["2024-06"]);
  });

  test("too little data and non-number columns are refused", () => {
    const rows = monthly([1, 2, 3]).slice(0, MIN_FORECAST_POINTS - 1);
    expect(forecastColumn(rows, fieldsOf(rows), "Sales", 3).ok).toBe(false);
    const more = monthly([1, 2, 3, 4, 5, 6]);
    expect(forecastColumn(more, fieldsOf(more), "Region", 3).ok).toBe(false);
    expect(forecastColumn(more, fieldsOf(more), "Missing", 3).ok).toBe(false);
  });

  test("without a date column the rows are projected in file order", () => {
    const rows = Array.from({ length: 10 }, (_, i) => ({ Units: 5 + 2 * i }));
    const res = forecastColumn(rows, fieldsOf(rows), "Units", 2);
    if (res.ok === false) throw new Error(res.error);
    expect(res.forecast.basis).toBe("row");
    expect(res.forecast.points.map(p => p.value)).toEqual([25, 27]);
  });

  test("fitLine reports slope and intercept", () => {
    const line = fitLine([0, 1, 2, 3], [1, 3, 5, 7]);
    expect(line.slope).toBe(2);
    expect(line.intercept).toBe(1);
  });
});

describe("dashboard score", () => {
  const columns = ["Region", "Sales", "Date", "Units"];
  test("a headline figure, a comparison and a trend with no repeats scores full marks on those rules", () => {
    const s = scoreDashboard([
      { type: "kpi", title: "Sales", column: "Sales", value: 10 },
      { type: "bar", title: "Units by Region", xAxis: "Region", yAxis: "Units", data: [{ name: "A", value: 1 }] },
      { type: "line", title: "Sales by Date", xAxis: "Date", yAxis: "Sales", data: [{ index: "1", value: 1 }] },
    ], columns);
    expect(s).toMatchObject({ coverage: 100, redundancy: 100, clarity: 100, actionability: 100, overall: 100 });
    expect(s.suggestions).toEqual([]);
  });
  test("repeats, empty tiles and a missing trend lower the score and are named", () => {
    const s = scoreDashboard([
      { type: "kpi", title: "Sales", column: "Sales", value: 10 },
      { type: "kpi", title: "Sales", column: "Sales", value: 10 },
      { type: "bar", title: "Units by Region", xAxis: "Region", yAxis: "Units", data: [] },
      { type: "bar", title: "Sales by Region", xAxis: "Region", yAxis: "Sales", data: [{ name: "A", value: 1 }] },
    ], columns);
    expect(s.coverage).toBe(75);
    expect(s.redundancy).toBe(75);
    expect(s.clarity).toBe(75);
    expect(s.actionability).toBe(70);
    expect(s.suggestions.some(x => x.includes("line chart"))).toBe(true);
  });
  test("an empty dashboard scores zero", () => { expect(scoreDashboard([], columns).overall).toBe(0); });
});

describe("measure links", () => {
  test("links are correlations and never described as causes", () => {
    const rows = Array.from({ length: 20 }, (_, i) => ({ Ads: i, Sales: i * 3 + 1, Returns: 40 - i, Noise: [3, 1, 4, 1, 5, 9, 2, 6, 5, 3][i % 10] }));
    const { graph, summary } = measureLinks(rows, fieldsOf(rows));
    const ads = graph.find(n => n.name === "Ads");
    expect(ads?.children?.find(c => c.name === "Sales")?.impact).toBe(1);
    expect(ads?.children?.find(c => c.name === "Returns")?.description).toContain("against");
    expect(summary).toContain("does not show that one causes the other");
  });
});
