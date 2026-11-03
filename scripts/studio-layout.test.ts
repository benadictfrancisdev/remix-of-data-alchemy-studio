import { expect, test } from "bun:test";
import { inferFields } from "../src/lib/queryEngine";
import { addTile, computeTile, editCell, moveTile, removeTile, tileErrors, type StudioTile } from "../src/lib/studioLayout";
const rows = [{ Region: "North", Revenue: 100 }, { Region: "South", Revenue: 300 }, { Region: "North", Revenue: 50 }];
const fields = inferFields(["Region", "Revenue"], rows);
const kpi: StudioTile = { id: "a", kind: "kpi", title: "Total", measure: { field: "Revenue", agg: "sum" } };
const bar: StudioTile = { id: "b", kind: "bar", title: "By region", measure: { field: "Revenue", agg: "sum" }, dimension: "Region" };
test("KPI card totals every row", () => expect(computeTile(kpi, rows, fields).value).toBe(450));
test("chart groups by dimension", () => expect(computeTile(bar, rows, fields).data).toEqual([{ label: "South", value: 300 }, { label: "North", value: 150 }]));
test("chart without group-by is rejected", () => expect(tileErrors({ ...bar, dimension: undefined }, fields).length).toBe(1));
test("sum of text column is rejected", () => expect(tileErrors({ ...kpi, measure: { field: "Region", agg: "sum" } }, fields).length).toBe(1));
test("add, move, remove tiles", () => {
  const t = addTile([kpi], bar);
  expect(moveTile(t, "b", -1).map(x => x.id)).toEqual(["b", "a"]);
  expect(moveTile(t, "a", -1)).toBe(t);
  expect(removeTile(t, "a").map(x => x.id)).toEqual(["b"]);
});
test("cell edit changes KPI and keeps numbers numeric", () => {
  const edited = editCell(rows, 0, "Revenue", "1000");
  expect(edited[0].Revenue).toBe(1000);
  expect(rows[0].Revenue).toBe(100);
  expect(computeTile(kpi, edited, fields).value).toBe(1350);
  expect(editCell(rows, 0, "Revenue", "")[0].Revenue).toBeNull();
});
