// Pure helpers for the user-built Dashboard Studio: tiles are QueryPlan-backed,
// so KPI cards and charts reuse the deterministic query engine (no AI calls).
import { filterQueryRows, measureLabel, runQuery, toNumber, type Aggregation, type FieldInfo, type Row } from "./queryEngine";
import { definitionErrors, visualSchema, type VisualDefinition } from "../../supabase/functions/_shared/chartPlan";

export type TileKind = VisualDefinition["kind"];
export interface StudioTile extends Partial<Omit<VisualDefinition, "id" | "kind" | "title" | "measure">> {
  id: string;
  kind: TileKind;
  title: string;
  measure: { field: string; agg: Aggregation };
  dimension?: string;
  limit?: number;
}

const key = (owner: string, datasetId: string) => `spaceforge-studio:${encodeURIComponent(owner)}:${datasetId}`;

export function loadTiles(owner: string, datasetId: string): StudioTile[] {
  try { const raw = localStorage.getItem(key(owner, datasetId)); const list: unknown = raw ? JSON.parse(raw) : []; return Array.isArray(list) ? list.flatMap(item => { const parsed = visualSchema.safeParse({ ...item, datasetId: item.datasetId ?? datasetId }); return parsed.success ? [parsed.data] : []; }) : []; } catch { return []; }
}
export function saveTiles(owner: string, datasetId: string, tiles: StudioTile[]) {
  localStorage.setItem(key(owner, datasetId), JSON.stringify(tiles));
}

export const newTileId = () => `t-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
export const addTile = (tiles: StudioTile[], t: StudioTile) => [...tiles, t];
export const updateTile = (tiles: StudioTile[], t: StudioTile) => tiles.map(x => x.id === t.id ? t : x);
export const removeTile = (tiles: StudioTile[], id: string) => tiles.filter(x => x.id !== id);
export function moveTile(tiles: StudioTile[], id: string, delta: -1 | 1) {
  const i = tiles.findIndex(x => x.id === id), j = i + delta;
  if (i < 0 || j < 0 || j >= tiles.length) return tiles;
  const next = [...tiles]; [next[i], next[j]] = [next[j], next[i]]; return next;
}

export function tileErrors(t: StudioTile, fields: FieldInfo[]): string[] {
  const parsed = visualSchema.safeParse({ ...t, datasetId: t.datasetId ?? "current", title: t.title || "Untitled" });
  if (!parsed.success) return ["Unsupported or incomplete chart settings"];
  const errors = definitionErrors(parsed.data, { id: t.datasetId ?? "current", name: "Current dataset", fields });
  if (["scatter", "bubble", "histogram"].includes(t.kind) && fields.find(f=>f.name===t.measure.field)?.type!=="number") errors.push("This chart requires a numeric measure.");
  if (t.kind === "waterfall" && t.sort?.by === "value") errors.push("Waterfall needs category order, not measure order.");
  return errors;
}

/** Returns chart rows as {label, value}, or a single KPI value. */
export function computeTile(t: StudioTile, rows: Row[], fields: FieldInfo[]): { data: { label: string; value: number | null; series?: string; size?: number | null }[]; value: number | null; matchedRows: number } {
  const label = measureLabel(t.measure);
  const isDate = fields.find(f => f.name === t.dimension)?.type === "date";
  const res = runQuery(rows, {
    dimensions: ["kpi", "statistic", "histogram"].includes(t.kind) || !t.dimension ? [] : [t.dimension, ...(t.legend ? [t.legend] : [])],
    measures: [t.measure, ...(t.secondaryMeasure ? [t.secondaryMeasure] : [])], filters: t.filters ?? [], filterLogic: t.filterLogic,
    dateGrain: isDate ? t.dateGrain ?? "month" : undefined,
    sort: t.sort ? { by: t.sort.by === "value" ? label : t.dimension ?? label, dir: t.sort.dir } : t.kind === "waterfall" ? { by: t.dimension ?? label, dir: "asc" } : undefined,
    limit: ["kpi", "statistic", "histogram"].includes(t.kind) ? undefined : t.limit ?? 12,
  }, fields);
  let data = res.rows.map(r => ({ label: t.dimension ? String(r[t.dimension]) : label, value: (r[label] as number | null) ?? null, ...(t.legend ? { series: String(r[t.legend]) } : {}), ...(t.secondaryMeasure ? { size: (r[measureLabel(t.secondaryMeasure)] as number | null) ?? null } : {}) }));
  if (["scatter", "bubble"].includes(t.kind)) {
    data = filterQueryRows(rows, t.filters ?? [], t.filterLogic, fields).flatMap(r => { const x = toNumber(r[t.dimension ?? ""]), value = toNumber(r[t.measure.field]), size = t.secondaryMeasure ? toNumber(r[t.secondaryMeasure.field]) : undefined; return x === null || value === null || (t.kind === "bubble" && (size === null || size === undefined || size < 0)) ? [] : [{ label: String(x), value, ...(size !== undefined ? { size } : {}) }]; }).slice(0, t.limit ?? 50);
  }
  if (t.kind === "histogram") {
    const values = filterQueryRows(rows, t.filters ?? [], t.filterLogic, fields).map(r => toNumber(r[t.measure.field])).filter((v): v is number => v !== null);
    if (!values.length) data = []; else { const lo = values.reduce((a, b) => Math.min(a, b), Infinity), hi = values.reduce((a, b) => Math.max(a, b), -Infinity), step = (hi - lo) / 10 || 1; data = Array.from({ length: 10 }, (_, i) => ({ label: `${(lo + i * step).toFixed(1)}–${(lo + (i + 1) * step).toFixed(1)}`, value: values.filter(v => Math.min(9, Math.floor((v - lo) / step)) === i).length })); }
  }
  return { data, value: data[0]?.value ?? null, matchedRows: res.matchedRows };
}

/** Applies one cell edit immutably; numeric-looking input stays a number. */
export function editCell(rows: Row[], index: number, column: string, input: string): Row[] {
  const trimmed = input.trim();
  const identifier = /(?:^|[\s_-])(id|code|zip|pin|phone)$/i.test(column) || /[a-z](ID|Id)$/.test(column);
  const value: unknown = trimmed === "" ? null : !identifier && !/^0\d/.test(trimmed) && /^-?\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : input;
  return rows.map((r, i) => i === index ? { ...r, [column]: value } : r);
}
