// Ask: the AI proposes a query definition from the question and the column list;
// this file checks it against the real columns and turns it into a dashboard tile
// that the query engine calculates from the full rows. No figure comes from the AI.
import type { FieldInfo, QueryPlan } from "./queryEngine";
import { tileErrors, newTileId, type StudioTile } from "./studioLayout";
import { checkAskAnswer, isPersonalColumn, type AskPayload, type AskPlan } from "../../supabase/functions/ai/contract";

/** What is sent with a question: column names and types only, never rows. */
export function askPayload(question: string, fields: FieldInfo[]): AskPayload {
  return { question: question.trim().slice(0, 500), columns: fields.slice(0, 300).map(f => ({ name: f.name.slice(0, 200), type: f.type })) };
}

const KIND: Record<AskPlan["chartType"], StudioTile["kind"]> = { bar: "bar", line: "line", pie: "pie", table: "table", kpi: "kpi" };
const AGG_WORD: Record<AskPlan["aggregation"], string> = { sum: "Total", avg: "Average", count: "Count of", min: "Lowest", max: "Highest" };

export const planTitle = (p: AskPlan) => `${AGG_WORD[p.aggregation]} ${p.metric}${p.groupBy ? ` by ${p.groupBy}` : ""}`;

/** Re-checks the plan against this dataset's columns and builds the tile; unknown columns are refused. */
export function tileFromPlan(raw: unknown, fields: FieldInfo[], datasetId: string): { tile: StudioTile | null; plan: AskPlan | null; errors: string[] } {
  const checked = checkAskAnswer(raw, fields.map(f => ({ name: f.name, type: f.type })));
  if (checked.ok === false) return { tile: null, plan: null, errors: checked.errors };
  if ("cannotAnswer" in checked.value) return { tile: null, plan: null, errors: [checked.value.cannotAnswer] };
  const plan = checked.value;
  const isDate = fields.find(f => f.name === plan.groupBy)?.type === "date";
  const tile: StudioTile = {
    id: newTileId(), datasetId, title: planTitle(plan), kind: plan.groupBy ? KIND[plan.chartType] : "kpi",
    measure: { field: plan.metric, agg: plan.aggregation },
    ...(plan.groupBy ? { dimension: plan.groupBy } : {}),
    filters: plan.filters.map(f => ({ field: f.column, op: f.op, value: f.value })), filterLogic: "and",
    ...(isDate ? { dateGrain: "month" as const } : {}),
    ...(plan.sort && !isDate ? { sort: { by: "value" as const, dir: plan.sort } } : {}),
    limit: plan.limit ?? (isDate ? 60 : 12), width: "normal", height: "normal",
  };
  const errors = tileErrors(tile, fields);
  return errors.length ? { tile: null, plan, errors } : { tile, plan, errors: [] };
}

/** Three starter questions written from this dataset's own columns. */
export function exampleQuestions(fields: FieldInfo[]): string[] {
  // Personal columns (email, phone, name) make poor examples and are left out.
  fields = fields.filter(f => !isPersonalColumn(f.name));
  const numbers = fields.filter(f => f.type === "number");
  const categories = fields.filter(f => f.type === "text" && f.distinct >= 2 && f.distinct <= 50);
  const date = fields.find(f => f.type === "date");
  const anyText = categories[0] ?? fields.find(f => f.type === "text");
  const out: string[] = [];
  const add = (q: string) => { if (!out.includes(q)) out.push(q); };
  if (numbers[0] && anyText) add(`What is the total ${numbers[0].name} by ${anyText.name}?`);
  if (numbers[0] && date) add(`How does ${numbers[0].name} change by month?`);
  if (numbers[1] && (categories[1] ?? anyText)) add(`Which ${(categories[1] ?? anyText).name} has the highest average ${numbers[1].name}?`);
  if (anyText) add(`How many rows are there for each ${anyText.name}?`);
  if (numbers[0]) add(`What is the average ${numbers[0].name}?`);
  if (numbers[0]) add(`What is the highest ${numbers[0].name}?`);
  if (fields[0]) add(`How many rows have a ${fields[0].name}?`);
  return out.slice(0, 3);
}

/** The built-in (no AI) planner's result as the same kind of tile, for when AI is unavailable. */
export function tileFromQueryPlan(plan: QueryPlan, fields: FieldInfo[], datasetId: string): { tile: StudioTile | null; errors: string[] } {
  const m = plan.measures[0];
  if (!m) return { tile: null, errors: ["Mention a column to measure."] };
  const dimension = plan.dimensions[0];
  const isDate = fields.find(f => f.name === dimension)?.type === "date";
  const tile: StudioTile = {
    id: newTileId(), datasetId, title: `${m.agg === "count" ? "Count of" : m.agg === "avg" ? "Average" : m.agg === "min" ? "Lowest" : m.agg === "max" ? "Highest" : "Total"} ${m.field}${dimension ? ` by ${dimension}` : ""}`,
    kind: !dimension ? "kpi" : isDate ? "line" : "bar", measure: m, ...(dimension ? { dimension } : {}),
    filters: plan.filters, filterLogic: plan.filterLogic ?? "and", ...(isDate ? { dateGrain: plan.dateGrain ?? "month" } : {}),
    ...(plan.sort && !isDate ? { sort: { by: "value" as const, dir: plan.sort.dir } } : {}), limit: plan.limit ?? (isDate ? 60 : 12), width: "normal", height: "normal",
  };
  const errors = tileErrors(tile, fields);
  return errors.length ? { tile: null, errors } : { tile, errors: [] };
}
