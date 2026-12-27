// Browser and server share the same strict definition; no rows or SQL here.
import { z } from "zod";

export const chartKinds = ["kpi", "statistic", "bar", "horizontal-bar", "stacked-bar", "line", "area", "pie", "donut", "scatter", "bubble", "histogram", "waterfall", "funnel", "treemap", "heatmap", "table", "matrix"] as const;
export const aggregations = ["sum", "avg", "count", "distinct", "min", "max", "median", "stddev"] as const;
export const filterOps = ["eq", "neq", "gt", "lt", "contains", "between", "in", "isnull", "notnull"] as const;
export const filterSchema = z.object({ field: z.string().min(1).max(200), op: z.enum(filterOps), value: z.string().max(1000) }).strict();
const visualObject = z.object({
  id: z.string().max(120).default(""), title: z.string().min(1).max(160), description: z.string().max(600).optional(),
  datasetId: z.string().min(1).max(200), kind: z.enum(chartKinds),
  measure: z.object({ field: z.string().min(1).max(200), agg: z.enum(aggregations) }).strict(),
  dimension: z.string().max(200).optional(), legend: z.string().max(200).optional(),
  secondaryMeasure: z.object({ field: z.string().min(1).max(200), agg: z.enum(aggregations) }).strict().optional(),
  filters: z.array(filterSchema).max(20).default([]), filterLogic: z.enum(["and", "or"]).default("and"),
  dateGrain: z.enum(["day", "week", "month", "quarter", "year"]).optional(),
  limit: z.number().int().min(1).max(500).default(50),
  sort: z.object({ by: z.enum(["label", "value"]), dir: z.enum(["asc", "desc"]) }).strict().optional(),
  formatting: z.object({ number: z.enum(["number", "compact", "currency", "INR", "percent"]).default("number"), color: z.enum(["primary", "chart-2", "chart-3", "chart-4"]).default("primary"), labels: z.boolean().default(false), showLegend: z.boolean().default(true) }).strict().optional(),
  width: z.enum(["normal", "wide"]).default("normal"), height: z.enum(["normal", "tall"]).default("normal"),
}).strict();
export interface VisualDefinition {
  id: string; title: string; description?: string; datasetId: string; kind: typeof chartKinds[number];
  measure: { field: string; agg: typeof aggregations[number] }; dimension?: string; legend?: string;
  secondaryMeasure?: { field: string; agg: typeof aggregations[number] };
  filters: { field: string; op: typeof filterOps[number]; value: string }[]; filterLogic: "and" | "or";
  dateGrain?: "day" | "week" | "month" | "quarter" | "year"; limit: number;
  sort?: { by: "label" | "value"; dir: "asc" | "desc" };
  formatting?: { number: "number" | "compact" | "currency" | "INR" | "percent"; color: "primary" | "chart-2" | "chart-3" | "chart-4"; labels: boolean; showLegend: boolean };
  width: "normal" | "wide"; height: "normal" | "tall";
}
// Explicit outputs preserve required keys under the host's non-strictNullChecks TS configuration.
export const visualSchema = visualObject as z.ZodType<VisualDefinition, z.ZodTypeDef, unknown>;
export const metadataSchema = z.object({
  id: z.string().min(1).max(200), name: z.string().min(1).max(200),
  fields: z.array(z.object({ name: z.string().min(1).max(200), type: z.enum(["number", "date", "text"]) }).strict()).min(1).max(300),
}).strict();
const requestObject = z.object({
  prompt: z.string().trim().min(1).max(4000), dataset: metadataSchema,
  overrides: z.object({ kind: z.enum(chartKinds).optional(), dimension: z.string().max(200).optional(), field: z.string().max(200).optional(), agg: z.enum(aggregations).optional() }).strict().default({}),
}).strict();
export interface PlanningRequest { prompt: string; dataset: { id: string; name: string; fields: { name: string; type: "number" | "date" | "text" }[] }; overrides: { kind?: VisualDefinition["kind"]; dimension?: string; field?: string; agg?: VisualDefinition["measure"]["agg"] } }
export const requestSchema = requestObject as z.ZodType<PlanningRequest, z.ZodTypeDef, unknown>;
export function definitionErrors(v: VisualDefinition, dataset: PlanningRequest["dataset"]): string[] {
  const errors: string[] = [];
  const fields = new Map(dataset.fields.map(f => [f.name, f]));
  if (v.datasetId !== dataset.id) errors.push("The visual refers to a different dataset. Select its source again.");
  const measures = [v.measure, ...(v.secondaryMeasure ? [v.secondaryMeasure] : [])];
  for (const m of measures) {
    const f = fields.get(m.field);
    if (!f) errors.push(`Field "${m.field}" is unavailable.`);
    else if (!["count", "distinct"].includes(m.agg) && f.type !== "number") errors.push(`"${m.field}" is not numeric. Choose Count or Distinct count.`);
  }
  for (const name of [v.dimension, v.legend].filter((x): x is string => Boolean(x))) if (!fields.has(name)) errors.push(`Field "${name}" is unavailable.`);
  if (!["kpi", "statistic", "histogram", "scatter", "bubble"].includes(v.kind) && !v.dimension) errors.push("Choose a category or X-axis field.");
  if (["scatter", "bubble"].includes(v.kind) && (!v.dimension || fields.get(v.dimension)?.type !== "number")) errors.push("Scatter and bubble charts require a numeric X-axis.");
  if (["stacked-bar", "heatmap", "matrix"].includes(v.kind) && !v.legend) errors.push("Choose a second category (legend).");
  if (v.kind === "bubble" && !v.secondaryMeasure) errors.push("Choose a numeric bubble-size measure.");
  if (v.dateGrain && fields.get(v.dimension ?? "")?.type !== "date") errors.push("Date grouping needs a date field, not a text or number column.");
  for (const f of v.filters) {
    const field = fields.get(f.field);
    if (!field) errors.push(`Filter field "${f.field}" is unavailable.`);
    if (["gt", "lt", "between"].includes(f.op) && field?.type === "text") errors.push(`"${f.field}" needs an equals or contains filter.`);
    if (!["isnull", "notnull"].includes(f.op) && !f.value.trim()) errors.push(`Enter a filter value for "${f.field}".`);
    const parts = f.value.split("|");
    if (f.op === "between" && parts.length !== 2) errors.push("Between requires two values separated by |.");
    if (field && ["gt", "lt", "between"].includes(f.op)) {
      const vals = f.op === "between" ? parts : [f.value];
      const parsed = vals.map(s => field.type === "date" ? Date.parse(s) : Number(s));
      if (parsed.some(n => !Number.isFinite(n)) || (f.op === "between" && parsed[0] > parsed[1])) errors.push(`Enter a valid, ordered ${field.type === "date" ? "date" : "numeric"} range for "${f.field}".`);
    }
  }
  return errors;
}
export function validateSuggestions(raw: unknown, request: PlanningRequest) {
  const envelope = z.object({ visuals: z.array(z.unknown()).max(12), warnings: z.array(z.string().max(600)).max(20).default([]) }).strict().parse(raw);
  const visuals: VisualDefinition[] = [];
  const warnings = [...envelope.warnings];
  envelope.visuals.forEach((item, i) => {
    const candidate = visualSchema.safeParse(item);
    if (!candidate.success) { warnings.push(`Visual ${i + 1}: unsupported or incomplete configuration. Choose its fields manually.`); return; }
    const v = candidate.data;
    const o = request.overrides;
    const merged = { ...v, ...(o.kind ? { kind: o.kind } : {}), ...(o.dimension ? { dimension: o.dimension } : {}), measure: { field: o.field ?? v.measure.field, agg: o.agg ?? v.measure.agg } };
    const errors = definitionErrors(merged, request.dataset);
    if (errors.length) warnings.push(`${v.title}: ${errors.join(" ")}`); else visuals.push(merged);
  });
  return { visuals, warnings };
}