import { z } from "zod";
import { filterQueryRows, queryBucket, inferFields, type Row, type FieldInfo } from "./queryEngine";
import { filterSchema } from "../../supabase/functions/_shared/chartPlan";
import { tileErrors, type StudioTile } from "./studioLayout";

const stateSchema = z.object({ datasetId: z.string(), employeeField: z.string().default(""), employeeIds: z.array(z.string()).max(500).default([]), filters: z.array(filterSchema).max(20).default([]), logic: z.enum(["and", "or"]).default("and") }).strict();
export interface StudioFilterState { datasetId: string; employeeField: string; employeeIds: string[]; filters: { field: string; op: "eq"|"neq"|"gt"|"lt"|"contains"|"between"|"in"|"isnull"|"notnull"; value: string }[]; logic: "and" | "or" }
export const emptyStudioFilters = (datasetId: string): StudioFilterState => ({ datasetId, employeeField: "", employeeIds: [], filters: [], logic: "and" });
const key = (owner: string, dataset: string, dashboard: string) => `spaceforge-studio-filters:${encodeURIComponent(owner)}:${dataset}:${dashboard}`;
export function loadStudioFilters(owner: string, dataset: string, dashboard: string): StudioFilterState {
  try { const parsed = stateSchema.safeParse(JSON.parse(localStorage.getItem(key(owner,dataset,dashboard)) ?? "null")); return parsed.success && parsed.data.datasetId === dataset ? parsed.data as StudioFilterState : emptyStudioFilters(dataset); } catch { return emptyStudioFilters(dataset); }
}
export function saveStudioFilters(owner: string, dataset: string, dashboard: string, state: StudioFilterState) {
  const parsed = stateSchema.parse(state); if (parsed.datasetId !== dataset) throw new Error("Filter source does not match dashboard"); localStorage.setItem(key(owner,dataset,dashboard),JSON.stringify(parsed));
}
export function applyStudioFilters(rows: Row[], fields: FieldInfo[], datasetId: string, state: StudioFilterState): Row[] {
  // No guessed cross-dataset relationships. Each field binding is explicit.
  if (datasetId !== state.datasetId) return rows;
  const names = new Set(fields.map(f=>f.name));
  if ((state.employeeIds.length && !names.has(state.employeeField)) || state.filters.some(f=>!names.has(f.field))) return [];
  if(state.filters.length && tileErrors({id:"",kind:"kpi",title:"Filters",datasetId,measure:{field:fields[0]?.name??"",agg:"count"},filters:state.filters},fields).length)return [];
  const employees = new Set(state.employeeIds);
  const scoped = employees.size ? rows.filter(r=>r[state.employeeField] !== null && r[state.employeeField] !== undefined && employees.has(String(r[state.employeeField]))) : rows;
  return filterQueryRows(scoped,state.filters,state.logic);
}
export function employeeOptions(rows: Row[], idField: string) {
  const names=Object.keys(rows[0] ?? {});
  const find=(pattern:RegExp)=>names.find(n=>pattern.test(n));
  const nameField=find(/^(employee[ _-]?name|staff[ _-]?name|full[ _-]?name)$/i);
  const department=find(/^department$/i), designation=find(/^designation$/i), status=find(/^(active|status|employee[ _-]?status)$/i);
  const map=new Map<string,{id:string;detail:string}>();
  for(const r of rows){if(r[idField]===null||r[idField]===undefined||String(r[idField])==="")continue;const id=String(r[idField]);const detail=[nameField,department,designation,status].flatMap(f=>f && r[f]!==null && r[f]!==undefined?[String(r[f])]:[]).join(" · ");if(!map.has(id))map.set(id,{id,detail});}
  return [...map.values()].sort((a,b)=>a.id.localeCompare(b.id));
}
export function supportingRecords(tile: StudioTile, rows: Row[], fields: FieldInfo[], label?: string, series?: string): Row[] {
  const scoped = filterQueryRows(rows,tile.filters ?? [],tile.filterLogic);
  if(label===undefined || !tile.dimension || ["kpi","statistic","histogram"].includes(tile.kind))return scoped;
  const date = fields.find(f=>f.name===tile.dimension)?.type==="date";
  return scoped.filter(r=>queryBucket(r[tile.dimension ?? ""],date?tile.dateGrain??"month":undefined)===label && (!series||!tile.legend||String(r[tile.legend])===series));
}
export function studioFields(columns: string[], rows: Row[]): FieldInfo[] { return inferFields(columns,rows); }