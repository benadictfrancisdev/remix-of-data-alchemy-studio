// Shared, deterministic analytics query engine used by the Data Explorer.
// Both manual building and plain-English questions compile to the same
// validated QueryPlan, so results never depend on an AI model.

import { detectDateOrder, localDayKey, parseDateValue, type DateOrder } from "./dates";

export type Row = Record<string, unknown>;
export type FieldType = "number" | "date" | "text";
export type Aggregation = "sum" | "avg" | "count" | "min" | "max" | "distinct" | "median" | "stddev";
export type FilterOp = "eq" | "neq" | "gt" | "lt" | "contains" | "between" | "in" | "isnull" | "notnull";
export type DateGrain = "day" | "week" | "month" | "quarter" | "year";

export interface FieldInfo {
  name: string; type: FieldType; role: "dimension" | "measure"; distinct: number; missing: number;
  /** Date columns: the order their day and month are read in. */
  dateOrder?: DateOrder;
  /** Date columns: true when the values alone cannot settle the order (e.g. only 03/04/2024-style dates). */
  ambiguousDates?: boolean;
  dateExample?: string;
}
export interface MeasureSpec { field: string; agg: Aggregation }
export interface FilterSpec { field: string; op: FilterOp; value: string }
export interface QueryPlan {
  dimensions: string[];
  measures: MeasureSpec[];
  filters: FilterSpec[];
  filterLogic?: "and" | "or";
  sort?: { by: string; dir: "asc" | "desc" };
  limit?: number;
  dateGrain?: DateGrain;
}
export interface QueryResult { columns: string[]; rows: Row[]; sourceRows: number; matchedRows: number }

const isBlank = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");

export function toNumber(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v !== "string") return null;
  const cleaned = v.replace(/[₹$€£,\s]/g, "").replace(/%$/, "");
  if (cleaned === "" || !/^-?\d*\.?\d+(e-?\d+)?$/i.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

const toDate = parseDateValue;
const orderOf = (fields: FieldInfo[] | undefined, name: string) => fields?.find(f => f.name === name)?.dateOrder;

/** `preferredOrder` is used only for date columns whose own values do not settle day-first vs month-first. */
export function inferFields(columns: string[], rows: Row[], preferredOrder: DateOrder = "mdy"): FieldInfo[] {
  const sample = rows.slice(0, 2000);
  return columns.map(name => {
    let nums = 0, dates = 0, present = 0;
    const finding = detectDateOrder(sample.map(r => r[name]));
    const order = finding.order ?? preferredOrder;
    const seen = new Set<string>();
    for (const r of sample) {
      const v = r[name];
      if (isBlank(v)) continue;
      present++;
      if (seen.size < 5000) seen.add(String(v));
      if (toNumber(v) !== null) nums++;
      else if (toDate(v, order)) dates++;
    }
    const type: FieldType = present && nums / present >= 0.9 ? "number" : present && dates / present >= 0.9 ? "date" : "text";
    // Numeric IDs/codes with few repeats (e.g. year, id) are still measures by default; analysts can regroup.
    const idLike = /(?:^|[\s_-])(id|code|zip|pin|phone)$/i.test(name) || /[a-z](ID|Id)$/.test(name);
    return { name, type, role: type === "number" && !idLike ? "measure" : "dimension", distinct: seen.size, missing: sample.length - present,
      ...(type === "date" ? { dateOrder: order, ambiguousDates: finding.ambiguous, ...(finding.example ? { dateExample: finding.example } : {}) } : {}) };
  });
}

export function validatePlan(plan: QueryPlan, fields: FieldInfo[]): string[] {
  const names = new Map(fields.map(f => [f.name, f]));
  const errors: string[] = [];
  for (const d of plan.dimensions) if (!names.has(d)) errors.push(`Unknown field "${d}"`);
  for (const m of plan.measures) {
    if (!["sum", "avg", "count", "min", "max", "distinct", "median", "stddev"].includes(m.agg)) errors.push("Unsupported aggregation");
    const f = names.get(m.field);
    if (!f) errors.push(`Unknown field "${m.field}"`);
    else if (!["count", "distinct"].includes(m.agg) && f.type !== "number") errors.push(`"${m.field}" is not a number column; use Count or Distinct instead`);
  }
  for (const flt of plan.filters) {
    if (!names.has(flt.field)) errors.push(`Unknown filter field "${flt.field}"`);
    if (!["eq", "neq", "gt", "lt", "contains", "between", "in", "isnull", "notnull"].includes(flt.op)) errors.push("Unsupported filter operator");
  }
  if (plan.dateGrain && !["day", "week", "month", "quarter", "year"].includes(plan.dateGrain)) errors.push("Unsupported date grouping");
  if (!plan.dimensions.length && !plan.measures.length) errors.push("Choose at least one field");
  if (plan.limit !== undefined && (!Number.isInteger(plan.limit) || plan.limit < 1)) errors.push("Limit must be a positive whole number");
  return errors;
}

export const measureLabel = (m: MeasureSpec) => m.agg === "count" ? `Count of ${m.field}` : m.agg === "distinct" ? `Distinct ${m.field}` : `${{ sum: "Total", avg: "Average", min: "Minimum", max: "Maximum", median: "Median", stddev: "Standard deviation" }[m.agg]} ${m.field}`;

export function queryBucket(v: unknown, grain?: DateGrain, order?: DateOrder): string {
  if (!grain) return isBlank(v) ? "(blank)" : String(v);
  const d = toDate(v, order);
  if (!d) return isBlank(v) ? "(blank)" : String(v);
  const y = d.getFullYear(), m = d.getMonth() + 1;
  if (grain === "year") return String(y);
  if (grain === "quarter") return `${y}-Q${Math.ceil(m / 3)}`;
  if (grain === "month") return `${y}-${String(m).padStart(2, "0")}`;
  if (grain === "week") { const start = new Date(d); start.setDate(start.getDate() - (start.getDay() + 6) % 7); return localDayKey(start); }
  return localDayKey(d);
}

function matches(row: Row, f: FilterSpec, order?: DateOrder): boolean {
  const v = row[f.field];
  const comparable = (x: unknown) => toNumber(x) ?? toDate(x, order)?.getTime() ?? null;
  const x = comparable(v), y = comparable(f.value);
  switch (f.op) {
    case "eq": return String(v ?? "").toLowerCase() === f.value.toLowerCase();
    case "neq": return String(v ?? "").toLowerCase() !== f.value.toLowerCase();
    case "gt": return x !== null && y !== null && x > y;
    case "lt": return x !== null && y !== null && x < y;
    case "contains": return String(v ?? "").toLowerCase().includes(f.value.toLowerCase());
    case "isnull": return isBlank(v);
    case "notnull": return !isBlank(v);
    case "in": return f.value.split("|").some(s => String(v ?? "").toLowerCase() === s.trim().toLowerCase());
    case "between": { const [lo, hi] = f.value.split("|").map(comparable); return x !== null && lo !== null && hi !== null && x >= lo && x <= hi; }
  }
}

export function runQuery(rows: Row[], plan: QueryPlan, fields: FieldInfo[]): QueryResult {
  const errors = validatePlan(plan, fields);
  if (errors.length) throw new Error(errors.join("; "));
  const filtered = filterQueryRows(rows, plan.filters, plan.filterLogic, fields);
  const dateDims = new Set(fields.filter(f => f.type === "date").map(f => f.name));
  const groups = new Map<string, { keys: string[]; items: Row[] }>();
  for (const r of filtered) {
    const keys = plan.dimensions.map(d => queryBucket(r[d], dateDims.has(d) ? plan.dateGrain : undefined, orderOf(fields, d)));
    const k = JSON.stringify(keys);
    const g = groups.get(k) ?? { keys, items: [] };
    g.items.push(r);
    groups.set(k, g);
  }
  if (!plan.dimensions.length && !groups.size) groups.set("[]", { keys: [], items: [] });
  const labels = plan.measures.map(measureLabel);
  let out: Row[] = [...groups.values()].map(g => {
    const row: Row = {};
    plan.dimensions.forEach((d, i) => { row[d] = g.keys[i]; });
    plan.measures.forEach((m, i) => {
      const vals = g.items.map(r => r[m.field]);
      let res: number | null;
      if (m.agg === "count") res = vals.filter(v => !isBlank(v)).length;
      else if (m.agg === "distinct") res = new Set(vals.filter(v => !isBlank(v)).map(String)).size;
      else {
        const nums = vals.map(toNumber).filter((n): n is number => n !== null);
        if (!nums.length) res = null;
        else if (m.agg === "sum") res = nums.reduce((a, b) => a + b, 0);
        else if (m.agg === "avg") res = nums.reduce((a, b) => a + b, 0) / nums.length;
        else if (m.agg === "min") res = nums.reduce((a, b) => Math.min(a, b), Infinity);
        else if (m.agg === "max") res = nums.reduce((a, b) => Math.max(a, b), -Infinity);
        else if (m.agg === "median") { const sorted = [...nums].sort((a, b) => a - b); const mid = Math.floor(sorted.length / 2); res = sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2; }
        else { const mean = nums.reduce((a, b) => a + b, 0) / nums.length; res = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / nums.length); }
      }
      row[labels[i]] = res === null ? null : Math.round(res * 1e6) / 1e6;
    });
    return row;
  });
  const sortBy = plan.sort?.by ?? (labels[0] && plan.dimensions.length && !plan.dateGrain ? labels[0] : plan.dimensions[0]);
  const dir = plan.sort?.dir ?? (sortBy && labels.includes(sortBy) ? "desc" : "asc");
  if (sortBy) out.sort((a, b) => {
    const x = a[sortBy], y = b[sortBy];
    const c = typeof x === "number" && typeof y === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""), undefined, { numeric: true });
    return dir === "asc" ? c : -c;
  });
  if (plan.limit) out = out.slice(0, plan.limit);
  return { columns: [...plan.dimensions, ...labels], rows: out, sourceRows: rows.length, matchedRows: filtered.length };
}

export function filterQueryRows(rows: Row[], filters: FilterSpec[], logic: "and" | "or" = "and", fields?: FieldInfo[]): Row[] {
  if (!filters.length) return rows;
  const orders = filters.map(f => orderOf(fields, f.field));
  return rows.filter(r => logic === "or" ? filters.some((f, i) => matches(r, f, orders[i])) : filters.every((f, i) => matches(r, f, orders[i])));
}

// ---- Plain-English → QueryPlan (deterministic, no AI tokens) ----
const norm = (s: string) => s.toLowerCase().replace(/[_\-]+/g, " ").replace(/\s+/g, " ").trim();

function findField(text: string, fields: FieldInfo[], pred: (f: FieldInfo) => boolean = () => true): FieldInfo | undefined {
  const t = ` ${norm(text)} `;
  return fields.filter(pred)
    .map(f => ({ f, n: norm(f.name) }))
    .filter(({ n }) => t.includes(` ${n} `) || t.includes(` ${n}s `) || (n.length > 3 && t.includes(n)))
    .sort((a, b) => b.n.length - a.n.length)[0]?.f;
}

export interface PlanAttempt { plan: QueryPlan | null; explanation: string; errors: string[] }

export function planFromQuestion(question: string, fields: FieldInfo[]): PlanAttempt {
  const q = norm(question);
  if (!q) return { plan: null, explanation: "", errors: ["Type a question first"] };
  const agg: Aggregation = /\b(average|avg|mean)\b/.test(q) ? "avg" : /\b(count|how many|number of)\b/.test(q) ? "count" : /\b(max|maximum|highest|largest|biggest)\b/.test(q) && !/\btop\b/.test(q) ? "max" : /\b(min|minimum|lowest|smallest)\b/.test(q) && !/\bbottom\b/.test(q) ? "min" : "sum";
  const byPart = q.match(/\b(?:by|per|for each|across|over)\s+(.+?)(?:\s+(?:where|top|limit|sorted|in)\b|$)/)?.[1];
  const dims: string[] = [];
  if (byPart) for (const piece of byPart.split(/\s+and\s+|,/)) {
    const f = findField(piece, fields, x => x.role === "dimension" || x.type === "date");
    if (f && !dims.includes(f.name)) dims.push(f.name);
  }
  const beforeBy = byPart ? q.slice(0, q.indexOf(byPart)) : q;
  let measureField = findField(beforeBy, fields, f => f.type === "number" && !dims.includes(f.name));
  const measures: MeasureSpec[] = [];
  if (measureField) measures.push({ field: measureField.name, agg: agg === "count" ? "count" : agg });
  else if (agg === "count" || dims.length) {
    measureField = fields[0];
    if (measureField) measures.push({ field: (dims[0] ?? measureField.name), agg: "count" });
  }
  const grainWord = (["year", "quarter", "month", "day"] as DateGrain[]).find(g => new RegExp(`\\b(${g}|${g}ly|per ${g})\\b`).test(q) || (g === "day" && /\bdaily\b/.test(q)));
  const firstDate = fields.find(f => f.type === "date");
  if (grainWord && firstDate && !dims.some(d => fields.find(f => f.name === d)?.type === "date")) dims.unshift(firstDate.name);
  const top = q.match(/\b(top|bottom)\s+(\d+)\b/);
  const dateGrain = grainWord;
  const plan: QueryPlan = {
    dimensions: dims,
    measures,
    filters: [],
    limit: top ? Number(top[2]) : undefined,
    sort: top && measures[0] ? { by: measureLabel(measures[0]), dir: top[1] === "top" ? "desc" : "asc" } : undefined,
    dateGrain: dims.some(d => fields.find(f => f.name === d)?.type === "date") ? dateGrain ?? "month" : undefined,
  };
  const errors = validatePlan(plan, fields);
  if (!measures.length) errors.unshift("I couldn't find a number column in your question. Mention one, e.g. \"total revenue by region\".");
  const explanation = measures.length ? `${measures.map(measureLabel).join(", ")}${dims.length ? ` by ${dims.join(" and ")}` : ""}${plan.limit ? `, ${top?.[1]} ${plan.limit}` : ""}` : "";
  return { plan: errors.length ? null : plan, explanation, errors };
}
