import { expect, test } from "bun:test";
import { inferFields } from "../src/lib/queryEngine";
import { computeTile } from "../src/lib/studioLayout";
import { askPayload, exampleQuestions, tileFromPlan } from "../src/lib/askPlan";
import { computeFacts, factsPayload } from "../src/lib/insightFacts";

const rows = [
  { Region: "North", Revenue: 100, "Order Date": "2024-01-10", "Customer Email": "a@x.com", Units: 1 },
  { Region: "North", Revenue: 300, "Order Date": "2024-02-11", "Customer Email": "b@x.com", Units: 2 },
  { Region: "South", Revenue: 200, "Order Date": "2024-01-12", "Customer Email": "", Units: 3 },
  { Region: "South", Revenue: 50, "Order Date": "2024-02-13", "Customer Email": "d@x.com", Units: null },
  { Region: "West", Revenue: 25, "Order Date": "2024-02-14", "Customer Email": "e@x.com", Units: 5 },
];
const columns = Object.keys(rows[0]);
const fields = inferFields(columns, rows, "mdy");

test("ask sends the question with column names and types, never rows", () => {
  const payload = askPayload("Total revenue by region?", fields);
  expect(Object.keys(payload).sort()).toEqual(["columns", "question"]);
  expect(payload.columns).toContainEqual({ name: "Revenue", type: "number" });
  expect(JSON.stringify(payload)).not.toContain("a@x.com");
  expect(JSON.stringify(payload)).not.toContain("300");
});

test("the browser calculates the answer from the rows; unknown columns are refused", () => {
  const built = tileFromPlan({ metric: "Revenue", aggregation: "sum", groupBy: "Region", filters: [{ column: "Region", op: "neq", value: "West" }], sort: "desc", limit: 5, chartType: "bar" }, fields, "d1");
  expect(built.errors).toEqual([]);
  expect(computeTile(built.tile!, rows, fields).data).toEqual([{ label: "North", value: 400 }, { label: "South", value: 250 }]);
  const kpi = tileFromPlan({ metric: "Revenue", aggregation: "avg", groupBy: null, filters: [], sort: null, limit: null, chartType: "kpi" }, fields, "d1");
  expect(computeTile(kpi.tile!, rows, fields).value).toBe(135);
  expect(tileFromPlan({ metric: "Profit", aggregation: "sum", groupBy: "Region", filters: [], sort: null, limit: null, chartType: "bar" }, fields, "d1").tile).toBeNull();
  expect(tileFromPlan({ cannotAnswer: "No such column." }, fields, "d1").errors).toEqual(["No such column."]);
});

test("three example questions are written from the dataset's own columns", () => {
  const examples = exampleQuestions(fields);
  expect(examples.length).toBe(3);
  expect(examples.every(q => columns.some(c => q.includes(c)))).toBe(true);
});

test("insight results: totals, period change, top categories, missing values", () => {
  const facts = computeFacts(rows, fields);
  const get = (k: string) => facts.find(f => f.key === k);
  expect(get("rows.total")?.value).toBe(5);
  expect(get("total.Revenue")?.value).toBe(675);
  // February 375 against January 300.
  expect(get("change.Revenue")?.value).toBe(25);
  expect(get("top.Region")?.items?.[0]).toEqual({ label: "North", value: 400 });
  expect(get("missing.Units")?.value).toBe(1);
});

test("only calculated results are sent: no rows and no email, phone or name columns", () => {
  const facts = computeFacts(rows, fields);
  const payload = factsPayload(facts, fields);
  const text = JSON.stringify(payload);
  expect(text).not.toContain("x.com");
  expect(text).not.toContain("Customer Email");
  expect(Object.keys(payload).sort()).toEqual(["columns", "facts"]);
  expect(payload.facts.every(f => Object.keys(f).sort().join() === "key,label,value")).toBe(true);
});

test("outliers are counted with the interquartile rule", () => {
  const data = [10, 11, 12, 11, 10, 12, 11, 10, 12, 500].map(v => ({ Amount: v }));
  const f = inferFields(["Amount"], data, "mdy");
  expect(computeFacts(data, f).find(x => x.key === "outliers.Amount")?.value).toBe(1);
});

test("period change is not invented across a missing month", () => {
  const data = [{ Revenue: 100, Date: "2024-01-01" }, { Revenue: 200, Date: "2024-03-01" }];
  expect(computeFacts(data, inferFields(["Revenue", "Date"], data)).some(f => f.kind === "change")).toBe(false);
});

test("an outlier is counted even when most values are identical", () => {
  const data = [10,10,10,10,10,10,10,10,10,500].map(Amount => ({Amount}));
  expect(computeFacts(data, inferFields(["Amount"],data)).find(f=>f.key==="outliers.Amount")?.value).toBe(1);
});
