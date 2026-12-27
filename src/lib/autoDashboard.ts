// Local rules for the one-click dashboard: no AI, only field metadata decides the layout.
// Values are always calculated later by the query engine from the full rows.
import type { FieldInfo } from "./queryEngine";
import { tileErrors, type StudioTile } from "./studioLayout";

export const MAX_KPIS = 4;
export const MAX_CHARTS = 4;
const KPI_KINDS = ["kpi", "statistic"];
export const isKpi = (t: Pick<StudioTile, "kind">) => KPI_KINDS.includes(t.kind);
const signature = (t: StudioTile) => `${isKpi(t) ? "kpi" : t.kind}|${t.measure.agg}|${t.measure.field}|${t.dimension ?? ""}`;

const perUnit = (name: string) => /price|rate|percent|pct|ratio|score|rating|age|margin|avg|average|year/i.test(name);
const base = (datasetId: string) => ({ id: "", datasetId, filters: [], filterLogic: "and" as const, limit: 12, width: "normal" as const, height: "normal" as const });

/** Up to 4 KPI cards and 4 charts chosen from column types alone. */
export function localDashboardTiles(datasetId: string, fields: FieldInfo[]): StudioTile[] {
  if (!fields.length) return [];
  // Money-like totals lead; per-unit columns (price, rate, score…) are averaged, never summed.
  const rank = (n: string) => /revenue|sales|amount|income|turnover/i.test(n) ? 0 : /profit|total|value|cost|spend|expense/i.test(n) ? 1 : perUnit(n) ? 3 : 2;
  const measures = fields.filter(f => f.role === "measure" && f.type === "number").sort((x, y) => rank(x.name) - rank(y.name));
  const agg = (n: string) => perUnit(n) ? "avg" as const : "sum" as const;
  // Money columns are shown in the dataset's own currency.
  const money = (n: string) => rank(n) <= 1 || /price|fee|salary|payment|budget|tax/i.test(n) ? { formatting: { number: "currency" as const, color: "primary" as const, labels: false, showLegend: true } } : {};
  const dates = fields.filter(f => f.type === "date");
  const categories = fields.filter(f => f.type === "text" && f.distinct >= 2 && f.distinct <= 50).sort((a, b) => a.distinct - b.distinct);
  const anyField = [...fields].sort((a, b) => a.missing - b.missing)[0];
  const b = base(datasetId);

  const kpis: StudioTile[] = [{ ...b, kind: "kpi", title: "Total rows", measure: { field: anyField.name, agg: "count" } }];
  for (const m of measures.slice(0, 3)) kpis.push({ ...b, ...money(m.name), kind: "kpi", title: `${agg(m.name) === "avg" ? "Average" : "Total"} ${m.name}`, measure: { field: m.name, agg: agg(m.name) } });
  if (measures[0] && agg(measures[0].name) === "sum") kpis.push({ ...b, ...money(measures[0].name), kind: "kpi", title: `Average ${measures[0].name}`, measure: { field: measures[0].name, agg: "avg" } });
  for (const c of categories.slice(0, 2)) kpis.push({ ...b, kind: "kpi", title: `Different ${c.name} values`, measure: { field: c.name, agg: "distinct" } });

  const value = (i: number, fallback: FieldInfo) => measures[i] ? { field: measures[i].name, agg: agg(measures[i].name) } : measures[0] ? { field: measures[0].name, agg: agg(measures[0].name) } : { field: fallback.name, agg: "count" as const };
  const title = (m: { field: string; agg: string }, by: string) => m.agg === "count" ? `Rows by ${by}` : `${m.agg === "avg" ? "Average " : ""}${m.field} by ${by}`;
  const charts: StudioTile[] = [];
  if (dates[0]) { const m = value(0, dates[0]); charts.push({ ...b, kind: "line", title: `${m.agg === "count" ? "Rows" : m.field} over time`, measure: m, dimension: dates[0].name, dateGrain: "month", sort: { by: "label", dir: "asc" }, limit: 36 }); }
  if (categories[0]) { const m = value(0, categories[0]); charts.push({ ...b, kind: "bar", title: title(m, categories[0].name), measure: m, dimension: categories[0].name, sort: { by: "value", dir: "desc" }, limit: 10 }); }
  if (categories[1]) { const m = value(0, categories[1]); charts.push({ ...b, kind: "donut", title: title(m, categories[1].name), measure: m, dimension: categories[1].name, sort: { by: "value", dir: "desc" }, limit: 6 }); }
  if (categories[0] && measures[1]) { const m = value(1, categories[0]); charts.push({ ...b, kind: "horizontal-bar", title: title(m, categories[0].name), measure: m, dimension: categories[0].name, sort: { by: "value", dir: "desc" }, limit: 10 }); }
  if (categories[2]) { const m = value(0, categories[2]); charts.push({ ...b, kind: "horizontal-bar", title: title(m, categories[2].name), measure: m, dimension: categories[2].name, sort: { by: "value", dir: "desc" }, limit: 10 }); }
  if (categories[0] && !measures.length) charts.push({ ...b, kind: "pie", title: `Share of rows by ${categories[0].name}`, measure: { field: categories[0].name, agg: "count" }, dimension: categories[0].name, sort: { by: "value", dir: "desc" }, limit: 6 });
  for (const m of measures.slice(0, 2)) charts.push({ ...b, kind: "histogram", title: `Spread of ${m.name}`, measure: { field: m.name, agg: "count" } });

  return capDashboard([...kpis, ...charts], fields);
}

/** Keeps valid, non-duplicate tiles: at most 4 KPIs then 4 charts. */
export function capDashboard(tiles: StudioTile[], fields: FieldInfo[]): StudioTile[] {
  const seen = new Set<string>(), kpis: StudioTile[] = [], charts: StudioTile[] = [];
  for (const t of tiles) {
    const key = signature(t);
    if (seen.has(key) || tileErrors(t, fields).length) continue;
    const bucket = isKpi(t) ? kpis : charts;
    if (bucket.length >= (isKpi(t) ? MAX_KPIS : MAX_CHARTS)) continue;
    seen.add(key); bucket.push(t);
  }
  return [...kpis, ...charts];
}

/** AI suggestions first, topped up by local rules; with no usable AI plan this is the local dashboard. */
export function mergeDashboard(ai: StudioTile[], datasetId: string, fields: FieldInfo[]): { tiles: StudioTile[]; aiUsed: number } {
  const fromAi = capDashboard(ai, fields);
  const tiles = capDashboard([...fromAi, ...localDashboardTiles(datasetId, fields)], fields);
  return { tiles, aiUsed: fromAi.length };
}
