import { expect, test } from "bun:test";
import { inferFields, runQuery, planFromQuestion, validatePlan } from "../src/lib/queryEngine";
const rows = [
  { Region: "North", Date: "2026-01-05", Revenue: "1,000", Units: 2, OrderID: 1 },
  { Region: "North", Date: "2026-02-10", Revenue: 500, Units: 1, OrderID: 2 },
  { Region: "South", Date: "2026-01-20", Revenue: 2000, Units: 4, OrderID: 3 },
  { Region: "East", Date: "2026-04-02", Revenue: "", Units: 3, OrderID: 4 },
];
const fields = inferFields(["Region", "Date", "Revenue", "Units", "OrderID"], rows);
test("field roles", () => {
  expect(fields.find(f => f.name === "Revenue")?.role).toBe("measure");
  expect(fields.find(f => f.name === "Date")?.type).toBe("date");
  expect(fields.find(f => f.name === "OrderID")?.role).toBe("dimension");
});
test("sum by dimension sorted desc", () => {
  const r = runQuery(rows, { dimensions: ["Region"], measures: [{ field: "Revenue", agg: "sum" }], filters: [] }, fields);
  expect(r.rows[0]).toEqual({ Region: "South", "Total Revenue": 2000 });
  expect(r.rows.find(x => x.Region === "North")?.["Total Revenue"]).toBe(1500);
  expect(r.rows.find(x => x.Region === "East")?.["Total Revenue"]).toBeNull();
});
test("average ignores blanks; filters apply", () => {
  const r = runQuery(rows, { dimensions: [], measures: [{ field: "Revenue", agg: "avg" }], filters: [{ field: "Units", op: "gt", value: "1" }] }, fields);
  expect(r.rows[0]["Average Revenue"]).toBe(1500);
  expect(r.matchedRows).toBe(3);
});
test("monthly grain", () => {
  const r = runQuery(rows, { dimensions: ["Date"], measures: [{ field: "Units", agg: "sum" }], filters: [], dateGrain: "month" }, fields);
  expect(r.rows.map(x => x.Date)).toEqual(["2026-01", "2026-02", "2026-04"]);
  expect(r.rows[0]["Total Units"]).toBe(6);
});
test("rejects summing text", () => {
  expect(validatePlan({ dimensions: [], measures: [{ field: "Region", agg: "sum" }], filters: [] }, fields).length).toBe(1);
});
test("question → plan", () => {
  const a = planFromQuestion("top 2 total revenue by region", fields);
  expect(a.plan?.dimensions).toEqual(["Region"]);
  expect(a.plan?.limit).toBe(2);
  expect(runQuery(rows, a.plan!, fields).rows.map(x => x.Region)).toEqual(["South", "North"]);
  expect(planFromQuestion("average units per month", fields).plan?.dateGrain).toBe("month");
  expect(planFromQuestion("hello", fields).plan).toBeNull();
});
