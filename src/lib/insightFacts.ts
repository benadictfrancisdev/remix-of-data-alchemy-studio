// Insights: everything numeric is calculated here, in the browser, from the full rows.
// The AI receives only these results (never rows, and never email, phone or name columns)
// and points back at one of them by key; the page prints the figure from here.
import { runQuery, toNumber, type FieldInfo, type Row } from "./queryEngine";
import { isPersonalColumn, MAX_FACTS, type Fact, type FactsPayload } from "../../supabase/functions/ai/contract";

export type FactKind = "total" | "change" | "top" | "bottom" | "outliers" | "missing";
export interface InsightFact {
  key: string; kind: FactKind; label: string;
  /** The figure shown on the page. */
  value: number | null;
  /** How `value` is formatted. */
  unit: "number" | "percent" | "count";
  /** The column `value` is measured in, for currency formatting. */
  column?: string;
  /** Category breakdowns: label and figure pairs. */
  items?: { label: string; value: number }[];
  /** Plain-language context calculated alongside the figure. */
  detail?: string;
}

const blank = (v: unknown) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");
const round = (n: number) => Math.round(n * 100) / 100;

/** Totals, period-over-period change, top and bottom five categories, outliers and missing values. */
export function computeFacts(rows: Row[], fields: FieldInfo[]): InsightFact[] {
  const facts: InsightFact[] = [];
  if (!rows.length) return facts;
  const usable = fields.filter(f => !isPersonalColumn(f.name));
  const numbers = usable.filter(f => f.type === "number").slice(0, 6);
  const date = usable.find(f => f.type === "date");
  const categories = usable.filter(f => f.type === "text" && f.distinct >= 2 && f.distinct <= 200).slice(0, 3);
  facts.push({ key: "rows.total", kind: "total", label: "Rows in this dataset", value: rows.length, unit: "count" });

  for (const n of numbers) {
    const values = rows.map(r => toNumber(r[n.name])).filter((v): v is number => v !== null);
    if (!values.length) continue;
    const sum = values.reduce((a, b) => a + b, 0);
    facts.push({ key: `total.${n.name}`, kind: "total", label: `Total ${n.name}`, value: round(sum), unit: "number", column: n.name, detail: `Average ${round(sum / values.length)} across ${values.length} rows with a value` });

    // Outliers: beyond 1.5 times the interquartile range.
    if (values.length >= 8) {
      const sorted = [...values].sort((a, b) => a - b);
      const q = (p: number) => { const i = (sorted.length - 1) * p, lo = Math.floor(i); return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (i - lo); };
      const q1 = q(0.25), q3 = q(0.75), iqr = q3 - q1;
      if (iqr > 0) {
        const low = q1 - 1.5 * iqr, high = q3 + 1.5 * iqr;
        const count = values.filter(v => v < low || v > high).length;
        if (count) facts.push({ key: `outliers.${n.name}`, kind: "outliers", label: `Unusual values in ${n.name}`, value: count, unit: "count", detail: `Outside the usual range of ${round(low)} to ${round(high)}` });
      }
    }
  }

  // Latest period against the one before it, by calendar month.
  if (date) for (const n of numbers.slice(0, 3)) {
    try {
      const label = `Total ${n.name}`;
      const series = runQuery(rows, { dimensions: [date.name], measures: [{ field: n.name, agg: "sum" }], filters: [], dateGrain: "month", sort: { by: date.name, dir: "asc" } }, fields).rows
        .filter(r => /^\d{4}-\d{2}/.test(String(r[date.name])) && typeof r[label] === "number");
      if (series.length < 2) continue;
      const last = series[series.length - 1], prev = series[series.length - 2];
      // Compare only adjacent calendar months: a gap is not a period-over-period change.
      const monthIndex = (value: unknown) => { const [y,m] = String(value).slice(0,7).split("-").map(Number); return y*12+m; };
      if (monthIndex(last[date.name]) - monthIndex(prev[date.name]) !== 1) continue;
      const a = prev[label] as number, b = last[label] as number;
      if (a === 0) continue;
      facts.push({ key: `change.${n.name}`, kind: "change", label: `${n.name}: ${String(last[date.name])} compared with ${String(prev[date.name])}`, value: round(((b - a) / Math.abs(a)) * 100), unit: "percent", detail: `${round(b)} in ${String(last[date.name])}, ${round(a)} in ${String(prev[date.name])}` });
    } catch { /* a column the engine cannot group is skipped */ }
  }

  // Top and bottom five categories, by the first number column (or by row count without one).
  const measure = numbers[0];
  for (const c of categories) {
    try {
      const m = measure ? { field: measure.name, agg: "sum" as const } : { field: c.name, agg: "count" as const };
      const label = measure ? `Total ${measure.name}` : `Count of ${c.name}`;
      const all = runQuery(rows, { dimensions: [c.name], measures: [m], filters: [{ field: c.name, op: "notnull", value: "" }], sort: { by: label, dir: "desc" } }, fields).rows
        .map(r => ({ label: String(r[c.name]), value: r[label] as number })).filter(r => typeof r.value === "number");
      if (all.length < 2) continue;
      const what = measure ? `${measure.name} by ${c.name}` : `rows by ${c.name}`;
      facts.push({ key: `top.${c.name}`, kind: "top", label: `Highest ${what}`, value: all[0].value, unit: measure ? "number" : "count", column: measure?.name, items: all.slice(0, 5) });
      if (all.length >= 2) facts.push({ key: `bottom.${c.name}`, kind: "bottom", label: `Lowest ${what}`, value: all[all.length - 1].value, unit: measure ? "number" : "count", column: measure?.name, items: all.slice(-5).reverse() });
    } catch { /* skipped */ }
  }

  for (const f of usable) {
    const missing = rows.reduce((n, r) => n + (blank(r[f.name]) ? 1 : 0), 0);
    if (missing) facts.push({ key: `missing.${f.name}`, kind: "missing", label: `Missing values in ${f.name}`, value: missing, unit: "count", detail: `${round((missing / rows.length) * 100)}% of rows` });
  }
  return facts;
}

/** What leaves the browser: keys, labels and calculated figures. Personal columns are never included. */
export function factsPayload(facts: InsightFact[], fields: FieldInfo[]): FactsPayload {
  const order: FactKind[] = ["change", "top", "bottom", "outliers", "missing", "total"];
  const sorted = [...facts].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)).slice(0, MAX_FACTS);
  const sent: Fact[] = sorted.map(f => ({
    key: f.key.slice(0, 120), label: f.label.slice(0, 240),
    value: f.items ? f.items.map(i => `${i.label.slice(0, 60)}: ${i.value}`).join("; ").slice(0, 600) : f.detail ? `${f.value}${f.unit === "percent" ? "%" : ""} (${f.detail})`.slice(0, 600) : f.value,
  }));
  return { facts: sent, columns: fields.filter(f => !isPersonalColumn(f.name)).slice(0, 300).map(f => ({ name: f.name.slice(0, 200), type: f.type })) };
}
