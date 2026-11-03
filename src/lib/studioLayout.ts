// Pure helpers for the user-built Dashboard Studio: tiles are QueryPlan-backed,
// so KPI cards and charts reuse the deterministic query engine (no AI calls).
import { measureLabel, runQuery, validatePlan, type Aggregation, type FieldInfo, type Row } from "./queryEngine";

export type TileKind = "kpi" | "bar" | "line" | "pie" | "table";
export interface StudioTile {
  id: string;
  kind: TileKind;
  title: string;
  measure: { field: string; agg: Aggregation };
  dimension?: string;
  limit?: number;
}

const key = (owner: string, datasetId: string) => `spaceforge-studio:${encodeURIComponent(owner)}:${datasetId}`;

export function loadTiles(owner: string, datasetId: string): StudioTile[] {
  try { const raw = localStorage.getItem(key(owner, datasetId)); return raw ? JSON.parse(raw) : []; } catch { return []; }
}
export function saveTiles(owner: string, datasetId: string, tiles: StudioTile[]) {
  try { localStorage.setItem(key(owner, datasetId), JSON.stringify(tiles)); } catch { /* storage full: layout stays in memory */ }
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
  if (t.kind !== "kpi" && !t.dimension) return ["Choose a field to group by"];
  return validatePlan({ dimensions: t.kind === "kpi" || !t.dimension ? [] : [t.dimension], measures: [t.measure], filters: [] }, fields);
}

/** Returns chart rows as {label, value}, or a single KPI value. */
export function computeTile(t: StudioTile, rows: Row[], fields: FieldInfo[]): { data: { label: string; value: number | null }[]; value: number | null } {
  const label = measureLabel(t.measure);
  const isDate = fields.find(f => f.name === t.dimension)?.type === "date";
  const res = runQuery(rows, {
    dimensions: t.kind === "kpi" || !t.dimension ? [] : [t.dimension],
    measures: [t.measure], filters: [],
    dateGrain: isDate ? "month" : undefined,
    limit: t.kind === "kpi" ? undefined : t.limit ?? 12,
  }, fields);
  const data = res.rows.map(r => ({ label: t.dimension ? String(r[t.dimension]) : label, value: (r[label] as number | null) ?? null }));
  return { data, value: data[0]?.value ?? null };
}

/** Applies one cell edit immutably; numeric-looking input stays a number. */
export function editCell(rows: Row[], index: number, column: string, input: string): Row[] {
  const trimmed = input.trim();
  const value: unknown = trimmed === "" ? null : /^-?\d+(\.\d+)?$/.test(trimmed) ? Number(trimmed) : input;
  return rows.map((r, i) => i === index ? { ...r, [column]: value } : r);
}
