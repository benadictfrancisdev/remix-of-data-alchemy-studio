import { describe, expect, test } from "bun:test";
import { hasRawRows, sanitizeSnapshot, MAX_POINTS } from "../supabase/functions/share-dashboard/snapshot";

const rows = Array.from({ length: 500 }, (_, i) => ({
  region: ["North", "South", "East"][i % 3],
  month: `M${(i % 12) + 1}`,
  revenue: 100 + i,
  cost: 40,
  email: `person${i}@example.com`,
  salary: 50_000 + i,
}));
const legacy = {
  data: rows,
  columns: Object.keys(rows[0]),
  tiles: [
    { id: "k", type: "kpi", title: "Total revenue", value: 174_750 },
    { id: "b", type: "bar", title: "Revenue by region", config: { xKey: "region", yKey: "revenue" } },
    { id: "l", type: "line", title: "Trend", config: { xKey: "month", yKeys: ["revenue", "cost"] } },
    { id: "s", type: "scatter", title: "Revenue vs cost", config: { xKey: "revenue", yKey: "cost" } },
  ],
  insights: ["North leads"],
  summary: "Summary",
  secret: "internal note",
};

describe("share links expose only the dashboard's own data", () => {
  const safe = sanitizeSnapshot(legacy);
  const serialised = JSON.stringify(safe);

  test("dataset rows, column list and unknown keys are dropped", () => {
    expect(hasRawRows(legacy)).toBe(true);
    expect(hasRawRows(safe)).toBe(false);
    expect(safe).not.toHaveProperty("data");
    expect(safe).not.toHaveProperty("columns");
    expect(safe).not.toHaveProperty("secret");
    expect(safe.rowCount).toBe(500);
  });

  test("columns no tile displays never appear", () => {
    expect(serialised).not.toContain("example.com");
    expect(serialised).not.toContain("salary");
    expect(serialised).not.toContain("email");
  });

  test("chart tiles carry aggregated values, not rows", () => {
    const bar = safe.tiles.find((t) => t.id === "b")!;
    expect(bar.data).toHaveLength(3);
    const total = bar.data!.reduce((sum, r) => sum + (r.revenue as number), 0);
    expect(total).toBe(rows.reduce((sum, r) => sum + r.revenue, 0));
    expect(Object.keys(bar.data![0]).sort()).toEqual(["region", "revenue"]);

    const line = safe.tiles.find((t) => t.id === "l")!;
    expect(line.data).toHaveLength(12);
    expect(Object.keys(line.data![0]).sort()).toEqual(["cost", "month", "revenue"]);

    const scatter = safe.tiles.find((t) => t.id === "s")!;
    expect(scatter.data!.length).toBe(MAX_POINTS.scatter);
    expect(Object.keys(scatter.data![0]).sort()).toEqual(["cost", "revenue"]);
  });

  test("KPI values, insights and summary are kept", () => {
    expect(safe.tiles.find((t) => t.id === "k")!.value).toBe(174_750);
    expect(safe.insights).toEqual(["North leads"]);
    expect(safe.summary).toBe("Summary");
  });

  test("running it again changes nothing", () => {
    expect(sanitizeSnapshot(safe)).toEqual(safe);
  });

  test("malformed input yields an empty, safe snapshot", () => {
    expect(sanitizeSnapshot(null)).toEqual({ tiles: [], insights: [] });
    expect(sanitizeSnapshot({ tiles: "x", data: "y" })).toEqual({ tiles: [], insights: [] });
  });
});
