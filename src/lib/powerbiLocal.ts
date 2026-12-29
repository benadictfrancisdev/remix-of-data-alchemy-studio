// Local (no AI) rules behind the Power BI screen: dashboard scoring, the measure-link tree
// and turning a calculated Studio tile into a tile this screen can draw.
import { toNumber, type FieldInfo, type Row } from "./queryEngine";
import { computeTile, type StudioTile } from "./studioLayout";
import type { DashboardTile } from "../components/data-agent/powerbi/DraggableTile";

type TileLike = Pick<DashboardTile, "type" | "title"> & Partial<Pick<DashboardTile, "column" | "xAxis" | "yAxis" | "data" | "value">>;
export interface DashboardScoreResult { overall: number; coverage: number; redundancy: number; clarity: number; actionability: number; suggestions: string[] }

const pct = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);
const tileColumns = (t: TileLike, columns: string[]) => {
  const named = [t.column, t.xAxis, t.yAxis].filter((c): c is string => Boolean(c));
  const title = t.title.toLowerCase();
  return new Set([...named, ...columns.filter(c => title.includes(c.toLowerCase()))]);
};

/** Scores a dashboard from its own tiles with fixed rules; every figure can be re-derived by hand. */
export function scoreDashboard(tiles: TileLike[], columns: string[]): DashboardScoreResult {
  if (!tiles.length) return { overall: 0, coverage: 0, redundancy: 0, clarity: 0, actionability: 0, suggestions: ["Add a tile to score this dashboard."] };
  const used = new Set<string>();
  tiles.forEach(t => tileColumns(t, columns).forEach(c => used.add(c)));
  // Coverage: share of the dataset's columns (up to eight) that at least one tile shows.
  const coverage = Math.min(100, pct(columns.filter(c => used.has(c)).length, Math.min(columns.length, 8)));
  // Redundancy: share of tiles that are not a repeat of another tile (same type and same title).
  const signatures = new Set(tiles.map(t => `${t.type}|${t.title.trim().toLowerCase()}`));
  const redundancy = pct(signatures.size, tiles.length);
  // Clarity: share of tiles with a title and something to show.
  const clarity = pct(tiles.filter(t => t.title.trim() && (t.type === "kpi" ? typeof t.value === "number" : Array.isArray(t.data) && t.data.length > 0)).length, tiles.length);
  // Actionability: a headline figure, a comparison and a trend each add to the score.
  const has = (...types: string[]) => tiles.some(t => types.includes(t.type));
  const kpi = has("kpi", "gauge"), compare = has("bar", "pie", "treemap", "funnel", "conditional_bar", "combo", "waterfall"), trend = has("line", "area", "multi_line", "annotated_area", "stock_chart");
  const actionability = (kpi ? 40 : 0) + (compare ? 30 : 0) + (trend ? 30 : 0);
  const suggestions: string[] = [];
  if (coverage < 60) suggestions.push("Several columns are not shown on any tile; add a chart for the ones that matter.");
  if (redundancy < 100) suggestions.push("Some tiles repeat each other; remove the duplicates.");
  if (clarity < 100) suggestions.push("Some tiles have no title or no data to show; fix or remove them.");
  if (!kpi) suggestions.push("Add a headline figure so the main number is visible at a glance.");
  if (!compare) suggestions.push("Add a bar or pie chart to compare categories.");
  if (!trend) suggestions.push("Add a line chart to show change over time.");
  return { overall: Math.round((coverage + redundancy + clarity + actionability) / 4), coverage, redundancy, clarity, actionability, suggestions };
}

export interface LinkNode { name: string; impact: number; children?: LinkNode[]; description?: string }

function correlation(rows: Row[], a: string, b: string): number | null {
  const xs: number[] = [], ys: number[] = [];
  for (const r of rows) { const x = toNumber(r[a]), y = toNumber(r[b]); if (x !== null && y !== null) { xs.push(x); ys.push(y); } }
  const n = xs.length;
  if (n < 8) return null;
  const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2; }
  const den = Math.sqrt(dx * dy);
  return den === 0 ? null : num / den;
}

/** For up to three number columns, the other number columns that move with them (correlation, not cause). */
export function measureLinks(rows: Row[], fields: FieldInfo[]): { graph: LinkNode[]; summary: string } {
  const numbers = fields.filter(f => f.type === "number").slice(0, 12).map(f => f.name);
  const nodes: LinkNode[] = numbers.map(name => {
    const children = numbers.filter(o => o !== name).flatMap(o => {
      const r = correlation(rows, name, o);
      return r === null || Math.abs(r) < 0.2 ? [] : [{ name: o, impact: Math.round(Math.abs(r) * 100) / 100, description: `Moves ${r > 0 ? "with" : "against"} ${name} (correlation ${r.toFixed(2)})` }];
    }).sort((x, y) => y.impact - x.impact).slice(0, 5);
    const impact = children.length ? Math.round((children.reduce((s, c) => s + c.impact, 0) / children.length) * 100) / 100 : 0;
    return { name, impact, children, description: children.length ? "Average strength of its links" : undefined };
  }).filter(n => n.children && n.children.length).sort((x, y) => y.impact - x.impact).slice(0, 3);
  return { graph: nodes, summary: nodes.length
    ? `Links are correlations calculated from ${rows.length} rows. A link means two measures move together; it does not show that one causes the other.`
    : "No number columns in this data move together strongly enough to link." };
}

const KIND_TYPE: Record<string, DashboardTile["type"]> = { kpi: "kpi", statistic: "kpi", bar: "bar", column: "bar", line: "line", area: "area", pie: "pie", donut: "pie", table: "bar", histogram: "histogram", treemap: "treemap", funnel: "funnel" };

/** A calculated Studio tile drawn as a Power BI tile; null when this screen cannot draw that kind. */
export function tileFromStudio(tile: StudioTile, rows: Row[], fields: FieldInfo[], color?: string): DashboardTile | null {
  const type = KIND_TYPE[tile.kind];
  if (!type) return null;
  const result = computeTile(tile, rows, fields);
  const id = `ask-${tile.id}`;
  if (type === "kpi") return typeof result.value === "number" ? { id, type, title: tile.title, size: "small", column: tile.measure.field, value: result.value, color } : null;
  const points = result.data.filter(d => typeof d.value === "number");
  if (!points.length) return null;
  const trend = type === "line" || type === "area";
  return { id, type, title: tile.title, size: "medium", column: tile.measure.field, xAxis: tile.dimension, yAxis: tile.measure.field, color,
    data: points.map(d => (trend ? { index: d.label, value: d.value } : { name: d.label, value: d.value })) };
}
