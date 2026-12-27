// What a share link may contain: the dashboard's tiles with the aggregated
// values each one displays, never the dataset's rows or unused columns.
// Pure (no imports) so the browser, the edge function and tests share it.

export type Row = Record<string, unknown>;
export interface SafeTile {
  id: string;
  type: string;
  title: string;
  value?: number;
  change?: number;
  insight?: string;
  config?: { xKey?: string; yKey?: string; yKeys?: string[]; nameKey?: string; valueKey?: string };
  data?: Row[];
}
export interface SafeSnapshot {
  tiles: SafeTile[];
  insights: string[];
  summary?: string;
  source?: string;
  rowCount?: number;
}

export const MAX_TILES = 24;
export const MAX_POINTS = { bar: 12, pie: 12, line: 30, area: 30, scatter: 80 } as const;

const text = (v: unknown, max: number): string | undefined =>
  typeof v === "string" && v.trim() ? v.slice(0, max) : undefined;
const num = (v: unknown): number | undefined => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : undefined;
};
const obj = (v: unknown): Row => (v && typeof v === "object" && !Array.isArray(v) ? (v as Row) : {});
const label = (v: unknown) => (v === null || v === undefined || v === "" ? "(blank)" : String(v).slice(0, 80));

function config(type: string, raw: Row): SafeTile["config"] {
  const yKeys = Array.isArray(raw.yKeys)
    ? raw.yKeys.map((k) => text(k, 120)).filter((k): k is string => Boolean(k)).slice(0, 4)
    : [];
  const yKey = text(raw.yKey, 120);
  if (type === "bar" || type === "scatter") return { xKey: text(raw.xKey, 120), yKey };
  if (type === "pie") return { nameKey: text(raw.nameKey, 120), valueKey: text(raw.valueKey, 120) };
  if (type === "line" || type === "area") return { xKey: text(raw.xKey, 120), yKeys: yKeys.length ? yKeys : yKey ? [yKey] : [] };
  return undefined;
}

/** Sums `values` per distinct `key`, keeping first-seen order. */
function grouped(rows: Row[], key: string, values: string[]): Row[] {
  const groups = new Map<string, Row>();
  for (const row of rows) {
    const name = label(row?.[key]);
    let g = groups.get(name);
    if (!g) { g = { [key]: name }; for (const v of values) g[v] = 0; groups.set(name, g); }
    for (const v of values) g[v] = (g[v] as number) + (num(row?.[v]) ?? 0);
  }
  return [...groups.values()];
}

function tileData(type: string, cfg: SafeTile["config"], rows: Row[]): Row[] | undefined {
  if (!cfg || !rows.length) return undefined;
  if (type === "bar" || type === "pie") {
    const key = type === "bar" ? cfg.xKey : cfg.nameKey;
    const value = type === "bar" ? cfg.yKey : cfg.valueKey;
    if (!key || !value) return undefined;
    return grouped(rows, key, [value]).sort((a, b) => (b[value] as number) - (a[value] as number)).slice(0, MAX_POINTS[type]);
  }
  if (type === "line" || type === "area") {
    if (!cfg.xKey || !cfg.yKeys?.length) return undefined;
    return grouped(rows, cfg.xKey, cfg.yKeys).slice(0, MAX_POINTS[type]);
  }
  if (type === "scatter") {
    const { xKey, yKey } = cfg;
    if (!xKey || !yKey) return undefined;
    const points: Row[] = [];
    for (const row of rows) {
      const x = num(row?.[xKey]), y = num(row?.[yKey]);
      if (x !== undefined && y !== undefined) points.push({ [xKey]: x, [yKey]: y });
      if (points.length >= MAX_POINTS.scatter) break;
    }
    return points;
  }
  return undefined;
}

/** True when a stored snapshot still carries dataset rows from before this rule. */
export const hasRawRows = (raw: unknown): boolean => Array.isArray(obj(raw).data);

/**
 * Reduces any snapshot to what its tiles display. Safe to run twice: a tile's
 * own aggregated data is the input when the dataset rows are already gone.
 */
export function sanitizeSnapshot(raw: unknown): SafeSnapshot {
  const snap = obj(raw);
  const rows = Array.isArray(snap.data) ? (snap.data as Row[]) : [];
  const tiles: SafeTile[] = (Array.isArray(snap.tiles) ? snap.tiles : []).slice(0, MAX_TILES).map((t: unknown, i: number) => {
    const tile = obj(t);
    const type = text(tile.type, 20) ?? "note";
    const cfgIn = obj(tile.config);
    const cfg = config(type, cfgIn);
    const own = Array.isArray(tile.data) ? (tile.data as Row[]) : null;
    const out: SafeTile = { id: text(tile.id, 80) ?? `tile-${i}`, type, title: text(tile.title, 160) ?? "Untitled" };
    const value = num(tile.value) ?? num(cfgIn.value);
    const change = num(tile.change) ?? num(cfgIn.change);
    const insight = text(tile.insight, 600);
    if (value !== undefined) out.value = value;
    if (change !== undefined) out.change = change;
    if (insight) out.insight = insight;
    if (cfg) out.config = cfg;
    const data = tileData(type, cfg, own ?? rows);
    if (data) out.data = data;
    return out;
  });
  const out: SafeSnapshot = {
    tiles,
    insights: (Array.isArray(snap.insights) ? snap.insights : [])
      .map((s: unknown) => text(s, 500)).filter((s): s is string => Boolean(s)).slice(0, 8),
  };
  const summary = text(snap.summary, 1000);
  const source = text(snap.source, 80);
  const rowCount = num(snap.rowCount) ?? (rows.length || undefined);
  if (summary) out.summary = summary;
  if (source) out.source = source;
  if (rowCount !== undefined) out.rowCount = rowCount;
  return out;
}
