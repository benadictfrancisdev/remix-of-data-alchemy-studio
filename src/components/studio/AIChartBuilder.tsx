import { defaultDateOrder } from "@/lib/format";
import { useRef, useState } from "react";
import { Loader2, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { getDatasetOwner, getDatasetVersion, getActiveDataset, type StoredDataset } from "@/lib/datasetLibrary";
import { inferFields, measureLabel, type Row } from "@/lib/queryEngine";
import { invokeEdgeFunction } from "@/lib/edgeFunctions";
import { newTileId, tileErrors, type StudioTile } from "@/lib/studioLayout";
import { validateSuggestions, chartKinds, aggregations, type PlanningRequest, type VisualDefinition } from "../../../supabase/functions/_shared/chartPlan";
import VisualEditor, { kindLabel } from "./VisualEditor";
import VisualChart from "./VisualChart";

export default function AIChartBuilder({ dataset, library, owner, rows, onSelectDataset, onAdd, onClose }: {
  dataset: StoredDataset; library: StoredDataset[]; owner: string; rows: Row[]; onSelectDataset: (id: string) => void;
  onAdd: (tiles: StudioTile[]) => boolean; onClose: () => void;
}) {
  const [prompt, setPrompt] = useState("");
  const [search, setSearch] = useState("");
  const [overrides, setOverrides] = useState<PlanningRequest["overrides"]>({});
  const [visuals, setVisuals] = useState<VisualDefinition[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(0);
  const inFlight = useRef(false);
  const fields = inferFields(dataset.columns, rows, dataset.dateOrder ?? defaultDateOrder());
  const metadata = { id: dataset.id, name: dataset.name, fields: fields.map(f => ({ name: f.name, type: f.type })) };
  const version = getDatasetVersion(dataset);
  const propose = async () => {
    if (inFlight.current) return;
    inFlight.current = true; setBusy(true); setError(""); setVisuals([]); setWarnings([]);
    try {
      const request = { prompt, dataset: metadata, overrides };
      const { data, error: failure } = await invokeEdgeFunction<{ success: boolean; error?: string; data?: { visuals: unknown[]; warnings: string[] } }>("data-agent", { action: "studio_plan", ...request });
      const active = getActiveDataset();
      if (getDatasetOwner() !== owner || !active || getDatasetVersion(active) !== version) return;
      if (failure || !data?.success || !data.data) throw new Error(data?.error ?? failure?.message ?? "AI planning is unavailable. Create a chart manually instead.");
      const valid = validateSuggestions(data.data, request);
      setVisuals(valid.visuals); setWarnings(valid.warnings); setSelected(0);
      if (!valid.visuals.length) setError("No valid visuals were proposed. Select the missing fields manually.");
    } catch (e) { setError(e instanceof Error ? e.message : "AI planning failed. Your prompt is preserved."); }
    finally { setBusy(false); inFlight.current = false; }
  };
  const current = visuals[selected];
  const errors = visuals.flatMap(v => tileErrors(v, fields));
  const manual = () => { const field = overrides.field ?? fields.find(f => f.type === "number")?.name ?? fields[0]?.name ?? ""; const kind = overrides.kind ?? "bar"; setVisuals([{ id: "", title: "New visual", datasetId: dataset.id, kind, measure: { field, agg: overrides.agg ?? (fields.find(f => f.name === field)?.type === "number" ? "sum" : "count") }, dimension: overrides.dimension ?? fields.find(f => f.role === "dimension")?.name, filters: [], filterLogic: "and", limit: 50, width: "normal", height: "normal" }]); setSelected(0); };
  return <Dialog open onOpenChange={open => !open && onClose()}><DialogContent className="max-w-6xl w-[calc(100%-2rem)] max-h-[90dvh] overflow-y-auto"><DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Create with AI</DialogTitle></DialogHeader>
    <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-6 min-w-0">
      <section className="grid gap-4 content-start min-w-0">
        <div className="grid gap-2"><Input placeholder="Find a dataset…" aria-label="Find a dataset" value={search} onChange={e => setSearch(e.target.value)} /><Select value={dataset.id} onValueChange={onSelectDataset}><SelectTrigger aria-label="AI dataset"><SelectValue /></SelectTrigger><SelectContent>{library.filter(d => d.name.toLowerCase().includes(search.toLowerCase())).map(d => <SelectItem value={d.id} key={d.id}>{d.name}</SelectItem>)}</SelectContent></Select></div>
        <div className="text-xs text-muted-foreground space-y-1"><p>{rows.length.toLocaleString()} available rows{dataset.rowCount && dataset.rowCount > rows.length ? ` of ${dataset.rowCount.toLocaleString()} — partial browser copy` : ""} · {fields.length} fields</p><p>Updated {new Date(dataset.savedAt).toLocaleString()} · {fields.some(f => f.missing) ? "Missing values detected in inspected rows" : "No missing values in inspected rows"}</p><p>{fields.map(f => f.name).join(" · ")}</p></div>
        <label className="grid gap-2 text-sm font-medium">What would you like to create?<Textarea aria-label="Chart prompt" rows={5} maxLength={4000} value={prompt} onChange={e => setPrompt(e.target.value)} placeholder="Create a monthly revenue line chart and a total revenue KPI. Add a Region filter." /></label>
        <div className="flex flex-wrap gap-1">{["Show monthly sales revenue using a line chart.", "Compare department-wise employee count using a horizontal bar chart.", "Build a dashboard with total sales KPI, monthly sales trend, product-wise sales bar chart and region-wise revenue pie chart."].map((s, i) => <Button key={s} size="sm" variant="ghost" onClick={() => setPrompt(s)}>{["Monthly trend", "Department count", "Sales dashboard"][i]}</Button>)}</div>
        <div className="grid grid-cols-2 gap-3">
          <label className="grid gap-1 text-sm">Chart preference<Select value={overrides.kind ?? "auto"} onValueChange={s => { setOverrides({ ...overrides, kind: s === "auto" ? undefined : s as VisualDefinition["kind"] }); setVisuals([]); }}><SelectTrigger aria-label="Chart preference"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="auto">Auto recommend</SelectItem>{chartKinds.map(s => <SelectItem key={s} value={s}>{kindLabel(s)}</SelectItem>)}</SelectContent></Select></label>
          <label className="grid gap-1 text-sm">Aggregation preference<Select value={overrides.agg ?? "auto"} onValueChange={s => { setOverrides({ ...overrides, agg: s === "auto" ? undefined : s as VisualDefinition["measure"]["agg"] }); setVisuals([]); }}><SelectTrigger aria-label="Aggregation preference"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="auto">Auto recommend</SelectItem>{aggregations.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select></label>
          {(["dimension", "field"] as const).map(k => <label className="grid gap-1 text-sm" key={k}>{k === "dimension" ? "X-axis preference" : "Measure preference"}<Select value={overrides[k] ?? "auto"} onValueChange={s => { setOverrides({ ...overrides, [k]: s === "auto" ? undefined : s }); setVisuals([]); }}><SelectTrigger aria-label={k === "dimension" ? "X-axis preference" : "Measure preference"}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="auto">Auto recommend</SelectItem>{fields.map(f => <SelectItem key={f.name} value={f.name}>{f.name}</SelectItem>)}</SelectContent></Select></label>)}
        </div>
        <p className="text-xs text-muted-foreground">AI planning: 1 credit (admin exempt). Only your prompt and field metadata are sent. Results use this browser copy; saves remain in this browser.</p>
        <div className="flex flex-wrap gap-2"><Button disabled={busy || !prompt.trim() || owner === "guest"} onClick={propose}>{busy ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}Review AI plan</Button><Button variant="outline" onClick={manual}>Create manually</Button></div>
        {owner === "guest" && <p className="text-sm text-muted-foreground">Sign in for AI planning. Manual charts are available now.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {warnings.map((w, i) => <p key={i} className="text-sm text-muted-foreground">{w}</p>)}
        {visuals.length > 0 && <><div className="flex flex-wrap gap-2">{visuals.map((v, i) => <Button size="sm" variant={i === selected ? "secondary" : "ghost"} key={i} onClick={() => setSelected(i)}>{i + 1}. {v.title}</Button>)}</div>{current && <><p className="text-sm">{measureLabel(current.measure)}{current.dimension ? ` by ${current.dimension}` : ""} · {kindLabel(current.kind)}</p><VisualEditor value={current} fields={fields} onChange={v => setVisuals(visuals.map((x, i) => i === selected ? v as VisualDefinition : x))} /></>}</>}
      </section>
      <section className="min-w-0 border-t lg:border-t-0 lg:border-l border-border pt-4 lg:pt-0 lg:pl-6"><h2 className="font-medium">Preview</h2>{current ? <><h3 className="mt-4 text-sm font-medium">{current.title}</h3>{tileErrors(current, fields).length ? <p className="mt-4 text-sm text-destructive">Correct the settings to preview this visual.</p> : <VisualChart tile={current} rows={rows} fields={fields} />}<Badge variant="secondary" className="mt-4">{dataset.name}</Badge><p className="mt-2 text-xs text-muted-foreground">{current.filters.length} filters · {rows.length.toLocaleString()} source rows · {current.dateGrain ?? "Category grouping"}</p></> : <div className="py-20 text-center text-muted-foreground text-sm">No plan selected</div>}
        <div className="mt-6 flex flex-wrap gap-2"><Button disabled={!visuals.length || errors.length > 0 || busy} onClick={() => { if (onAdd(visuals.map(v => ({ ...v, id: newTileId() })))) onClose(); }}><Plus className="h-4 w-4 mr-2" />Generate & save {visuals.length || ""} {visuals.length === 1 ? "visual" : "visuals"}</Button><Button variant="ghost" onClick={onClose}>Cancel</Button></div>
      </section>
    </div>
  </DialogContent></Dialog>;
}