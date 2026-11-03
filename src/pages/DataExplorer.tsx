import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Calendar, Hash, Plus, Search, Sparkles, Type, X, Download, Table2, BarChart3, LineChart as LineIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import SEO from "@/components/SEO";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { getEffectiveRows, setActiveDataset } from "@/lib/datasetLibrary";
import {
  inferFields, measureLabel, planFromQuestion, runQuery, validatePlan,
  type Aggregation, type DateGrain, type FieldInfo, type FilterOp, type QueryPlan,
} from "@/lib/queryEngine";

const AGGS: { v: Aggregation; label: string }[] = [
  { v: "sum", label: "Total" }, { v: "avg", label: "Average" }, { v: "count", label: "Count" },
  { v: "distinct", label: "Distinct" }, { v: "min", label: "Minimum" }, { v: "max", label: "Maximum" },
];
const OPS: { v: FilterOp; label: string }[] = [
  { v: "eq", label: "is" }, { v: "neq", label: "is not" }, { v: "contains", label: "contains" }, { v: "gt", label: ">" }, { v: "lt", label: "<" },
];
const EMPTY: QueryPlan = { dimensions: [], measures: [], filters: [] };
const fmt = (v: unknown) => typeof v === "number" ? v.toLocaleString(undefined, { maximumFractionDigits: 2 }) : v === null || v === undefined ? "—" : String(v);
const icon = (f: FieldInfo) => f.type === "number" ? Hash : f.type === "date" ? Calendar : Type;

export default function DataExplorer() {
  const { dataset, library } = useActiveDataset();
  const rows = useMemo(() => dataset ? getEffectiveRows(dataset) : [], [dataset]);
  const fields = useMemo(() => dataset ? inferFields(dataset.columns, rows) : [], [dataset, rows]);
  const [plan, setPlan] = useState<QueryPlan>(EMPTY);
  const [fieldSearch, setFieldSearch] = useState("");
  const [question, setQuestion] = useState("");
  const [askNote, setAskNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [view, setView] = useState<"table" | "bar" | "line">("bar");
  const [lastDataset, setLastDataset] = useState<string | undefined>(dataset?.id);
  if (dataset?.id !== lastDataset) { setLastDataset(dataset?.id); setPlan(EMPTY); setAskNote(null); }

  const errors = plan.dimensions.length || plan.measures.length ? validatePlan(plan, fields) : [];
  const result = useMemo(() => {
    if (!fields.length || (!plan.dimensions.length && !plan.measures.length) || validatePlan(plan, fields).length) return null;
    try { return runQuery(rows, plan, fields); } catch { return null; }
  }, [rows, plan, fields]);

  const dims = fields.filter(f => f.role === "dimension");
  const meas = fields.filter(f => f.role === "measure");
  const match = (f: FieldInfo) => f.name.toLowerCase().includes(fieldSearch.toLowerCase());
  const hasDate = plan.dimensions.some(d => fields.find(f => f.name === d)?.type === "date");

  const addField = (f: FieldInfo) => setPlan(p => f.role === "measure"
    ? { ...p, measures: [...p.measures, { field: f.name, agg: "sum" }] }
    : p.dimensions.includes(f.name) ? p : { ...p, dimensions: [...p.dimensions, f.name], dateGrain: f.type === "date" ? p.dateGrain ?? "month" : p.dateGrain });

  const ask = () => {
    const a = planFromQuestion(question, fields);
    if (a.plan) { setPlan(a.plan); setAskNote({ ok: true, text: `Showing ${a.explanation}. You can adjust any field below.` }); if (a.plan.dateGrain) setView("line"); }
    else setAskNote({ ok: false, text: a.errors[0] ?? "I couldn't understand that question." });
  };

  const exportCsv = () => {
    if (!result) return;
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const csv = [result.columns.map(esc).join(","), ...result.rows.map(r => result.columns.map(c => esc(r[c])).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `${dataset?.name ?? "analysis"}-explorer.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  if (!dataset) return (
    <main className="max-w-xl mx-auto px-6 py-20 text-center">
      <SEO title="Data Explorer | SpaceForge" description="Explore your data by dimensions and measures." />
      <Table2 className="h-10 w-10 mx-auto text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-semibold">Load a dataset to explore</h1>
      <p className="mt-2 text-muted-foreground">Upload a spreadsheet or open the sample data, then come back to build your analysis.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild><Link to="/data-agent?tab=upload">Upload data</Link></Button>
        <Button asChild variant="outline"><Link to="/data-agent?tab=upload&demo=true">Use sample data</Link></Button>
      </div>
    </main>
  );

  const measureKeys = result ? result.columns.slice(plan.dimensions.length) : [];
  const chartable = result && plan.dimensions.length >= 1 && measureKeys.length >= 1;

  return (
    <main className="flex flex-col lg:flex-row min-h-full">
      <SEO title="Data Explorer | SpaceForge" description="Explore your data by dimensions and measures." />
      {/* Field list */}
      <aside className="lg:w-72 shrink-0 border-b lg:border-b-0 lg:border-r border-border bg-card p-4 space-y-4" aria-label="Fields">
        <div>
          <label className="text-xs font-medium text-muted-foreground" htmlFor="dataset-pick">Dataset</label>
          <Select value={dataset.id} onValueChange={id => setActiveDataset(id)}>
            <SelectTrigger id="dataset-pick" className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>{library.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
          <p className="mt-1.5 text-xs text-muted-foreground">{(dataset.rowCount ?? rows.length).toLocaleString()} rows · {fields.length} fields{dataset.rowCount && dataset.rowCount > rows.length ? ` · analysing first ${rows.length.toLocaleString()}` : ""}</p>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input value={fieldSearch} onChange={e => setFieldSearch(e.target.value)} placeholder="Search fields" className="pl-8" aria-label="Search fields" />
        </div>
        {[{ title: "Measures", list: meas }, { title: "Dimensions", list: dims }].map(group => (
          <div key={group.title}>
            <h2 className="text-xs font-semibold uppercase text-muted-foreground mb-1.5">{group.title} <span className="font-normal">({group.list.length})</span></h2>
            <ul className="space-y-0.5 max-h-64 overflow-y-auto">
              {group.list.filter(match).map(f => { const I = icon(f); return (
                <li key={f.name}>
                  <button onClick={() => addField(f)} className="w-full flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-muted text-left" title={`Add ${f.name}`}>
                    <I className="h-3.5 w-3.5 text-muted-foreground shrink-0" /><span className="truncate flex-1">{f.name}</span>
                    <span className="text-xs text-muted-foreground">{f.missing ? `${f.missing} blank` : ""}</span><Plus className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </li>); })}
              {!group.list.filter(match).length && <li className="text-xs text-muted-foreground px-2">None</li>}
            </ul>
          </div>
        ))}
      </aside>

      {/* Builder + results */}
      <section className="flex-1 min-w-0 p-4 sm:p-6 space-y-4">
        <div>
          <h1 className="text-xl font-semibold">Data Explorer</h1>
          <p className="text-sm text-muted-foreground">Ask a question or pick fields. Every number is calculated directly from your data in this browser.</p>
        </div>

        <form onSubmit={e => { e.preventDefault(); ask(); }} className="flex gap-2">
          <Input value={question} onChange={e => setQuestion(e.target.value)} placeholder={`e.g. total ${meas[0]?.name ?? "sales"} by ${dims[0]?.name ?? "region"}`} aria-label="Ask a question about your data" />
          <Button type="submit"><Sparkles className="h-4 w-4" />Build</Button>
        </form>
        {askNote && <p role="status" className={askNote.ok ? "text-sm text-muted-foreground" : "text-sm text-destructive"}>{askNote.text}</p>}

        <div className="rounded-lg border border-border bg-card p-4 grid gap-4 md:grid-cols-3">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-2">Group by</h3>
            <div className="flex flex-wrap gap-1.5">
              {plan.dimensions.map(d => <Badge key={d} variant="secondary" className="gap-1">{d}<button aria-label={`Remove ${d}`} onClick={() => setPlan(p => ({ ...p, dimensions: p.dimensions.filter(x => x !== d) }))}><X className="h-3 w-3" /></button></Badge>)}
              {!plan.dimensions.length && <span className="text-xs text-muted-foreground">Add a dimension from the list</span>}
            </div>
            {hasDate && <Select value={plan.dateGrain ?? "month"} onValueChange={v => setPlan(p => ({ ...p, dateGrain: v as DateGrain }))}>
              <SelectTrigger className="mt-2 h-8 w-32" aria-label="Date grouping"><SelectValue /></SelectTrigger>
              <SelectContent>{(["day", "month", "quarter", "year"] as DateGrain[]).map(g => <SelectItem key={g} value={g}>By {g}</SelectItem>)}</SelectContent>
            </Select>}
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-2">Values</h3>
            <div className="space-y-1.5">
              {plan.measures.map((m, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <Select value={m.agg} onValueChange={v => setPlan(p => ({ ...p, measures: p.measures.map((x, j) => j === i ? { ...x, agg: v as Aggregation } : x) }))}>
                    <SelectTrigger className="h-8 w-28" aria-label={`Calculation for ${m.field}`}><SelectValue /></SelectTrigger>
                    <SelectContent>{AGGS.map(a => <SelectItem key={a.v} value={a.v}>{a.label}</SelectItem>)}</SelectContent>
                  </Select>
                  <span className="text-sm truncate flex-1">{m.field}</span>
                  <button aria-label={`Remove ${m.field}`} onClick={() => setPlan(p => ({ ...p, measures: p.measures.filter((_, j) => j !== i) }))}><X className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              {!plan.measures.length && <span className="text-xs text-muted-foreground">Add a measure from the list</span>}
            </div>
          </div>
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-2">Filters</h3>
            <div className="space-y-1.5">
              {plan.filters.map((f, i) => (
                <div key={i} className="flex items-center gap-1">
                  <Select value={f.field} onValueChange={v => setPlan(p => ({ ...p, filters: p.filters.map((x, j) => j === i ? { ...x, field: v } : x) }))}>
                    <SelectTrigger className="h-8 w-24" aria-label="Filter field"><SelectValue /></SelectTrigger>
                    <SelectContent>{fields.map(x => <SelectItem key={x.name} value={x.name}>{x.name}</SelectItem>)}</SelectContent>
                  </Select>
                  <Select value={f.op} onValueChange={v => setPlan(p => ({ ...p, filters: p.filters.map((x, j) => j === i ? { ...x, op: v as FilterOp } : x) }))}>
                    <SelectTrigger className="h-8 w-20" aria-label="Filter condition"><SelectValue /></SelectTrigger>
                    <SelectContent>{OPS.map(o => <SelectItem key={o.v} value={o.v}>{o.label}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input className="h-8" value={f.value} aria-label="Filter value" onChange={e => setPlan(p => ({ ...p, filters: p.filters.map((x, j) => j === i ? { ...x, value: e.target.value } : x) }))} />
                  <button aria-label="Remove filter" onClick={() => setPlan(p => ({ ...p, filters: p.filters.filter((_, j) => j !== i) }))}><X className="h-3.5 w-3.5" /></button>
                </div>
              ))}
              <Button size="sm" variant="outline" onClick={() => setPlan(p => ({ ...p, filters: [...p.filters, { field: fields[0].name, op: "eq", value: "" }] }))}><Plus className="h-3.5 w-3.5" />Add filter</Button>
            </div>
          </div>
        </div>

        {errors.length > 0 && <p role="alert" className="text-sm text-destructive">{errors[0]}</p>}

        {result ? (
          <div className="rounded-lg border border-border bg-card">
            <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2.5">
              <p className="text-sm text-muted-foreground flex-1">{result.rows.length.toLocaleString()} results from {result.matchedRows.toLocaleString()} of {result.sourceRows.toLocaleString()} rows</p>
              <div className="flex gap-1" role="group" aria-label="View">
                {([["bar", BarChart3], ["line", LineIcon], ["table", Table2]] as const).map(([v, I]) => (
                  <Button key={v} size="sm" variant={view === v ? "secondary" : "ghost"} disabled={v !== "table" && !chartable} onClick={() => setView(v)} aria-label={`${v} view`} aria-pressed={view === v}><I className="h-4 w-4" /></Button>
                ))}
              </div>
              <Button size="sm" variant="outline" onClick={exportCsv}><Download className="h-4 w-4" />CSV</Button>
            </div>
            {chartable && view !== "table" ? (
              <div className="h-80 p-4">
                <ResponsiveContainer width="100%" height="100%">
                  {view === "bar" ? (
                    <BarChart data={result.rows.slice(0, 50)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey={plan.dimensions[0]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                      <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))" }} />
                      {measureKeys.map((k, i) => <Bar key={k} dataKey={k} fill={`hsl(var(--chart-${(i % 5) + 1}))`} radius={[3, 3, 0, 0]} />)}
                    </BarChart>
                  ) : (
                    <LineChart data={result.rows.slice(0, 200)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey={plan.dimensions[0]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                      <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
                      <Tooltip contentStyle={{ background: "hsl(var(--popover))", border: "1px solid hsl(var(--border))" }} />
                      {measureKeys.map((k, i) => <Line key={k} dataKey={k} stroke={`hsl(var(--chart-${(i % 5) + 1}))`} strokeWidth={2} dot={false} />)}
                    </LineChart>
                  )}
                </ResponsiveContainer>
                {result.rows.length > 50 && view === "bar" && <p className="text-xs text-muted-foreground">Chart shows the first 50 groups; the table has all {result.rows.length}.</p>}
              </div>
            ) : (
              <div className="overflow-auto max-h-[28rem]">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-muted"><tr>{result.columns.map(c => <th key={c} scope="col" className="text-left font-medium px-4 py-2 whitespace-nowrap">{c}</th>)}</tr></thead>
                  <tbody>{result.rows.slice(0, 500).map((r, i) => <tr key={i} className="border-t border-border">{result.columns.map(c => <td key={c} className={typeof r[c] === "number" ? "px-4 py-1.5 text-right tabular-nums" : "px-4 py-1.5"}>{fmt(r[c])}</td>)}</tr>)}</tbody>
                </table>
                {result.rows.length > 500 && <p className="p-3 text-xs text-muted-foreground">Showing 500 of {result.rows.length} results. Export CSV for all.</p>}
              </div>
            )}
          </div>
        ) : !errors.length && (
          <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            Pick a measure such as <strong>{meas[0] ? measureLabel({ field: meas[0].name, agg: "sum" }) : "a number column"}</strong> and a dimension to see results.
          </div>
        )}
      </section>
    </main>
  );
}
