import { defaultDateOrder } from "./format";
import type { DateOrder } from "./dates";
import { z } from "zod";
import { filterQueryRows, queryBucket, inferFields, type Row, type FieldInfo } from "./queryEngine";
import { filterSchema } from "../../supabase/functions/_shared/chartPlan";
import { tileErrors, type StudioTile } from "./studioLayout";

const stateSchema = z.object({ datasetId: z.string(), employeeField: z.string().default(""), employeeIds: z.array(z.string()).max(500).default([]), filters: z.array(filterSchema).max(20).default([]), logic: z.enum(["and", "or"]).default("and"), links:z.array(z.object({datasetId:z.string(),field:z.string()}).strict()).max(30).optional() }).strict();
export interface StudioFilterState { datasetId: string; employeeField: string; employeeIds: string[]; filters: { field: string; op: "eq"|"neq"|"gt"|"lt"|"contains"|"between"|"in"|"isnull"|"notnull"; value: string }[]; logic: "and" | "or"; links?:{datasetId:string;field:string}[] }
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
  return filterQueryRows(scoped,state.filters,state.logic,fields);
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
  const scoped = filterQueryRows(rows,tile.filters ?? [],tile.filterLogic,fields);
  if(label===undefined || !tile.dimension || ["kpi","statistic","histogram"].includes(tile.kind))return scoped;
  const dimensionField = fields.find(f=>f.name===tile.dimension), date = dimensionField?.type==="date";
  return scoped.filter(r=>queryBucket(r[tile.dimension ?? ""],date?tile.dateGrain??"month":undefined,dimensionField?.dateOrder)===label && (!series||!tile.legend||String(r[tile.legend])===series));
}
export function studioFields(columns: string[], rows: Row[], dateOrder?: DateOrder): FieldInfo[] { return inferFields(columns,rows,dateOrder ?? defaultDateOrder()); }

export function validateEmployeeLink(source: {columns:string[];rows:Row[]},sourceField:string,target:{columns:string[];rows:Row[]},targetField:string):string[] {
  if(/name/i.test(sourceField)||/name/i.test(targetField))return ["Use employee identifiers, not employee names."];
  if(!source.columns.includes(sourceField)||!target.columns.includes(targetField))return ["Select an existing employee identifier in both datasets."];
  const identifiers=(rows:Row[],field:string)=>new Set(rows.flatMap(r=>r[field]===null||r[field]===undefined||String(r[field])===""?[]:[String(r[field])]));
  const a=identifiers(source.rows,sourceField),b=identifiers(target.rows,targetField);
  if(!a.size||!b.size)return ["Both datasets need non-empty employee identifiers."];
  if(![...a].some(id=>b.has(id)))return ["No exact employee identifiers match. Leading zeros and case are not normalized."];
  return [];
}
export function linkedStudioRows(target:{id:string;columns:string[];rows:Row[];rowCount?:number|null},library:{id:string;columns:string[];rows:Row[];rowCount?:number|null}[],state:StudioFilterState):{rows:Row[];error?:string;linked:boolean}{
  const ownFields=studioFields(target.columns,target.rows);
  if(target.id===state.datasetId)return {rows:applyStudioFilters(target.rows,ownFields,target.id,state),linked:true};
  const link=state.links?.find(l=>l.datasetId===target.id);
  if(!link)return {rows:target.rows,linked:false};
  const source=library.find(d=>d.id===state.datasetId);
  if(!source)return {rows:[],error:"Employee filter source is unavailable.",linked:true};
  if((source.rowCount??0)>source.rows.length||(target.rowCount??0)>target.rows.length)return {rows:[],error:"Restore full source files before filtering linked datasets.",linked:true};
  const errors=validateEmployeeLink(source,state.employeeField,target,link.field);
  if(errors.length)return {rows:[],error:errors[0],linked:true};
  if(!state.employeeIds.length&&!state.filters.length)return {rows:target.rows,linked:true};
  const scoped=applyStudioFilters(source.rows,studioFields(source.columns,source.rows),source.id,state);
  const eligible=new Set(scoped.flatMap(r=>r[state.employeeField]===null||r[state.employeeField]===undefined?[]:[String(r[state.employeeField])]));
  // Semi-join: a target record is kept at most once, even with duplicate source IDs.
  return {rows:target.rows.filter(r=>r[link.field]!==null&&r[link.field]!==undefined&&eligible.has(String(r[link.field]))),linked:true};
}