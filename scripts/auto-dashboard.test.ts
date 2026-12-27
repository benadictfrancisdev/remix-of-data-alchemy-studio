import { expect, test } from "bun:test";
import { inferFields, type Row } from "../src/lib/queryEngine";
import { computeTile, tileErrors, type StudioTile } from "../src/lib/studioLayout";
import { localDashboardTiles, mergeDashboard, isKpi } from "../src/lib/autoDashboard";
import { authErrorMessage } from "../src/lib/authErrors";

const rows: Row[] = Array.from({ length: 3000 }, (_, i) => ({
  order_id: `A${i}`, date: `2024-${String((i % 12) + 1).padStart(2, "0")}-15`, region: ["North", "South", "East"][i % 3],
  product: ["Pen", "Book", "Bag", "Lamp"][i % 4], channel: ["Web", "Store"][i % 2], revenue: 10, units: 2, cost: 4, profit: 6, discount: 1,
}));
const columns = Object.keys(rows[0]);
const fields = inferFields(columns, rows);

test("local rules give at most 4 KPIs and 4 charts, all valid", () => {
  const tiles = localDashboardTiles("d1", fields);
  expect(tiles.filter(isKpi).length).toBe(4);
  expect(tiles.filter(t => !isKpi(t)).length).toBe(4);
  for (const t of tiles) expect(tileErrors(t, fields)).toEqual([]);
});

test("values are calculated from every row, not a sample", () => {
  const tiles = localDashboardTiles("d1", fields);
  const total = tiles.find(t => t.title === "Total rows")!;
  expect(computeTile(total, rows, fields).value).toBe(3000);
  const revenue = tiles.find(t => t.title === "Total revenue")!;
  expect(computeTile(revenue, rows, fields).value).toBe(30000);
});

test("revenue leads and per-unit columns are averaged, not summed", () => {
  const data: Row[] = Array.from({ length: 40 }, (_, i) => ({ category: ["A", "B"][i % 2], quantity: 3, unitPrice: 5, revenue: 15 }));
  const f = inferFields(["category", "quantity", "unitPrice", "revenue"], data);
  const tiles = localDashboardTiles("d4", f);
  expect(tiles[1].title).toBe("Total revenue");
  expect(tiles.find(t => t.measure.field === "unitPrice" && isKpi(t))?.measure.agg).toBe("avg");
  expect(tiles.find(t => t.kind === "bar")?.measure.field).toBe("revenue");
});

test("text-only data still gets a dashboard; no columns gives none", () => {
  const text: Row[] = Array.from({ length: 20 }, (_, i) => ({ name: `n${i}`, city: ["Pune", "Delhi"][i % 2] }));
  const tiles = localDashboardTiles("d2", inferFields(["name", "city"], text));
  expect(tiles.some(isKpi)).toBe(true);
  expect(tiles.some(t => !isKpi(t))).toBe(true);
  expect(localDashboardTiles("d3", [])).toEqual([]);
});

test("a failed or empty AI plan falls back to local rules; a good plan is kept and capped", () => {
  expect(mergeDashboard([], "d1", fields)).toEqual({ tiles: localDashboardTiles("d1", fields), aiUsed: 0 });
  const bad = { id: "", datasetId: "d1", kind: "bar", title: "Broken", measure: { field: "missing", agg: "sum" }, dimension: "region", filters: [], filterLogic: "and", limit: 10, width: "normal", height: "normal" } as StudioTile;
  expect(mergeDashboard([bad], "d1", fields).aiUsed).toBe(0);
  const good = Array.from({ length: 6 }, (_, i) => ({ ...bad, title: `AI ${i}`, kind: "bar", measure: { field: ["revenue", "units", "cost", "profit", "discount", "revenue"][i], agg: i === 5 ? "avg" : "sum" } })) as StudioTile[];
  const merged = mergeDashboard(good, "d1", fields);
  expect(merged.aiUsed).toBe(4);
  expect(merged.tiles.filter(t => !isKpi(t)).length).toBe(4);
  expect(merged.tiles.filter(isKpi).length).toBe(4);
});

test("every sign-up or login failure has a readable message", () => {
  expect(authErrorMessage({ code: "auth/email-already-in-use" }, "signup")).toContain("already registered");
  expect(authErrorMessage(new Error("Firebase: Error (auth/invalid-credential)."))).toContain("incorrect");
  expect(authErrorMessage({ code: "auth/popup-closed-by-user" }, "google")).toContain("closed");
  expect(authErrorMessage(new Error("Firebase: Error (auth/something-new)."), "signup")).toBe("We couldn't create your account. Please try again. (something-new)");
  for (const e of [null, undefined, "", {}, new Error("")]) expect(authErrorMessage(e).length).toBeGreaterThan(10);
});
