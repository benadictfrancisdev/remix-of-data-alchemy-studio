import { useEffect, useMemo, useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2, Sparkles, ArrowDown, ArrowUp, LayoutGrid, Pencil, Plus, Save, Trash2, Undo2, Table2, Copy, ListFilter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import SEO from "@/components/SEO";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { datasetCurrency, getEffectiveRows, getDatasetOwner, saveDataset, setActiveDataset } from "@/lib/datasetLibrary";
import DatasetSettings from "@/components/data-agent/DatasetSettings";
import { inferFields, measureLabel, type Row } from "@/lib/queryEngine";
import {
  addTile, editCell, moveTile, newTileId, removeTile, tileErrors, updateTile,
  type StudioTile, type TileKind,
} from "@/lib/studioLayout";

const KINDS: { v: TileKind; label: string }[] = [
  { v: "kpi", label: "KPI card" }, { v: "bar", label: "Bar chart" }, { v: "line", label: "Line chart" },
  { v: "pie", label: "Pie chart" }, { v: "table", label: "Table" },
];
import VisualChart from "@/components/studio/VisualChart";
import ManualVisualBuilder from "@/components/studio/ManualVisualBuilder";
import AIChartBuilder from "@/components/studio/AIChartBuilder";
import DashboardFilters from "@/components/studio/DashboardFilters";
import SupportingRecords from "@/components/studio/SupportingRecords";
import { applyStudioFilters, loadStudioFilters, saveStudioFilters, emptyStudioFilters, studioFields, linkedStudioRows, type StudioFilterState } from "@/lib/studioFilters";
import { countStudioDashboards, createStudioDashboard, listStudioDashboards, loadDashboardTiles, saveDashboardTiles } from "@/lib/studioDashboards";
import { useFullStudioLibrary } from "@/hooks/useFullStudioLibrary";
import EmployeeLinks from "@/components/studio/EmployeeLinks";
import {saveFullDataset,importFullCSV} from "@/lib/fullDatasetStore";
import * as XLSX from "xlsx";
import { mergeDashboard, isKpi } from "@/lib/autoDashboard";
import { currentPlan, dashboardLimitReached, notifyPlanLimit } from "@/lib/planLimits";
import { isAdminEmail } from "@/utils/adminConfig";
import { auth } from "@/lib/firebase";
import { invokeEdgeFunction } from "@/lib/edgeFunctions";
import { validateSuggestions } from "../../supabase/functions/_shared/chartPlan";
const AI_TIMEOUT_MS = 20000;
type AutoBuild = { status: "idle" | "building" | "done" | "error"; message: string };
const PAGE = 50;

export default function DashboardStudio() {
  const active = useActiveDataset();
  const fullLibrary=useFullStudioLibrary(active.owner,active.library);
  const library=fullLibrary.items,owner=active.owner;
  const dataset=library.find(d=>d.id===active.dataset?.id) ?? active.dataset;
  const importInput=useRef<HTMLInputElement>(null);
  const [importing,setImporting]=useState(false);
  const baseRows = useMemo(() => dataset ? getEffectiveRows(dataset) : [], [dataset]);
  const [tab, setTab] = useState<"dashboard" | "data">("dashboard");
  const [tiles, setTiles] = useState<StudioTile[]>([]);
  const [editing, setEditing] = useState<StudioTile | null>(null);
  const [draftRows, setDraftRows] = useState<Row[] | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [globalFilters, setGlobalFilters] = useState<StudioFilterState>(emptyStudioFilters(dataset?.id ?? ""));
  const [recordSelection, setRecordSelection] = useState<{tile:StudioTile;label?:string;series?:string}|null>(null);
  const [dashboardId, setDashboardId] = useState("default");
  const [newDashboard, setNewDashboard] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [dashboardName, setDashboardName] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [layoutRevision, setLayoutRevision] = useState(0);
  const dashboards = dataset ? listStudioDashboards(owner, dataset.id) : [];
  const [params, setParams] = useSearchParams();
  const autoRequested = params.get("auto") === "1";
  const [autoBuild, setAutoBuild] = useState<AutoBuild>({ status: "idle", message: "" });
  const autoStarted = useRef("");

  useEffect(() => { setDashboardId("default"); setDraftRows(null); setPage(0); setEditing(null); setRecordSelection(null); setNewDashboard(false); setDeleteId(null); }, [dataset?.id, owner]);
  useEffect(() => { setTiles(dataset ? loadDashboardTiles(owner, dataset.id, dashboardId) : []); setGlobalFilters(dataset ? loadStudioFilters(owner,dataset.id,dashboardId) : emptyStudioFilters("")); setRecordSelection(null); }, [dataset?.id, owner, dashboardId]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = draftRows ?? baseRows;
  const fields = useMemo(() => dataset ? studioFields(dataset.columns, rows, dataset.dateOrder) : [], [dataset, rows]);

  const scopedRows = useMemo(() => dataset ? applyStudioFilters(rows,fields,dataset.id,globalFilters) : [], [rows,fields,dataset,globalFilters]);
  const changeFilters = (state:StudioFilterState) => { if(!dataset)return;try { saveStudioFilters(owner,dataset.id,dashboardId,state);setGlobalFilters(state);setRecordSelection(null); } catch { toast.error("Filters could not be saved. Your previous filters are unchanged."); } };

  const commitTiles = (next: StudioTile[]) => {
    if (!dataset) return false;
    try { saveDashboardTiles(owner, dataset.id, dashboardId, next); setTiles(next); setLayoutRevision(n => n + 1); return true; }
    catch { toast.error("Dashboard could not be saved", { description: "Your browser storage is full. Your existing saved dashboard is unchanged." }); return false; }
  };

  // Studio dashboards live in this browser, so this limit is checked on screen (cloud dashboards are checked by the database).
  const dashboardLimitHit = () => {
    const plan = currentPlan();
    if (isAdminEmail(auth.currentUser?.email) || !dashboardLimitReached(plan, countStudioDashboards(owner, active.library.map(d => d.id)))) return false;
    notifyPlanLimit({ limit: "max_dashboards", max: plan?.max_dashboards ?? null, plan: plan?.id ?? "free" });
    return true;
  };

  // "Create my dashboard": AI plans the layout when it can; local rules cover every other case.
  // Either way the numbers come from the full rows through the query engine.
  useEffect(() => {
    if (!autoRequested || !dataset || fullLibrary.loading) return;
    const runKey = `${owner}:${dataset.id}`;
    if (autoStarted.current === runKey) return;
    autoStarted.current = runKey;
    const datasetId = dataset.id, name = dataset.name, capturedOwner = owner;
    const done = () => setParams(prev => { const next = new URLSearchParams(prev); next.delete("auto"); return next; }, { replace: true });
    if (dashboardLimitHit()) { setAutoBuild({ status: "error", message: "You've reached the number of dashboards your plan includes. Remove a dashboard's visuals or upgrade, then try again." }); done(); return; }
    if (!baseRows.length || !fields.length) { setAutoBuild({ status: "error", message: `${name} has no rows to chart. Upload a file with data, then create the dashboard again.` }); done(); return; }
    setAutoBuild({ status: "building", message: `Building your dashboard from ${baseRows.length.toLocaleString()} rows…` });
    (async () => {
      let suggested: StudioTile[] = [], aiNote = capturedOwner === "guest" ? "" : "AI planning was unavailable";
      if (capturedOwner !== "guest") {
        try {
          const request = { prompt: "Build an overview dashboard for this dataset with up to 4 KPI cards and up to 4 charts that show the most useful totals, trends and category comparisons.", dataset: { id: datasetId, name: name.slice(0, 200), fields: fields.slice(0, 300).map(f => ({ name: f.name, type: f.type })) }, overrides: {} };
          const result = await Promise.race([
            invokeEdgeFunction<{ success: boolean; error?: string; data?: { visuals: unknown[]; warnings: string[] } }>("data-agent", { action: "studio_plan", ...request }),
            new Promise<never>((_, reject) => setTimeout(() => reject(new Error("AI planning took too long")), AI_TIMEOUT_MS)),
          ]);
          if (result.error || !result.data?.success || !result.data.data) throw new Error(result.data?.error ?? result.error?.message ?? "AI planning was unavailable");
          suggested = validateSuggestions(result.data.data, request).visuals;
          if (!suggested.length) aiNote = "AI returned no usable charts";
        } catch (e) { aiNote = e instanceof Error && e.message ? e.message : "AI planning was unavailable"; }
      }
      if (getDatasetOwner() !== capturedOwner) return;
      try {
        const { tiles: built, aiUsed } = mergeDashboard(suggested, datasetId, fields);
        if (!built.length) throw new Error("No column in this file can be charted. Add your own visualization below.");
        const withIds = built.map(t => ({ ...t, id: newTileId() }));
        const existing = loadDashboardTiles(capturedOwner, datasetId, "default");
        const target = existing.length ? createStudioDashboard(capturedOwner, datasetId, `Overview ${new Date().toLocaleDateString()}`).id : "default";
        saveDashboardTiles(capturedOwner, datasetId, target, withIds);
        setDashboardId(target); setTiles(withIds); setLayoutRevision(n => n + 1); setTab("dashboard");
        const counts = `${withIds.filter(isKpi).length} key numbers and ${withIds.filter(t => !isKpi(t)).length} charts from all ${baseRows.length.toLocaleString()} rows`;
        setAutoBuild({ status: "done", message: aiUsed ? `Dashboard ready: ${counts}. ${aiUsed === withIds.length ? "Planned with AI." : "Planned with AI and completed with local rules."}` : `Dashboard ready: ${counts}. Built with local rules${aiNote ? ` because AI could not be used (${aiNote.replace(/\.$/, "")})` : ""}.` });
      } catch (e) {
        setAutoBuild({ status: "error", message: e instanceof Error && /quota|storage/i.test(e.message) ? "Your browser storage is full, so the dashboard could not be saved. Remove an older dataset and try again." : e instanceof Error ? e.message : "The dashboard could not be created." });
      } finally { done(); }
    })();
  }, [autoRequested, dataset?.id, owner, fullLibrary.loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = (kind: TileKind) => {
    const m = fields.find(f => f.role === "measure");
    const d = fields.find(f => f.role === "dimension");
    setEditing({ id: "", kind, title: "", datasetId: dataset?.id, measure: m ? { field: m.name, agg: "sum" } : { field: fields[0]?.name ?? "", agg: "count" }, dimension: kind === "kpi" ? undefined : d?.name, limit: 12 });
  };
  const saveEditing = (t:StudioTile) => {
    return commitTiles(t.id ? updateTile(tiles,t) : addTile(tiles,{...t,id:newTileId()}));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const idx = rows.map((_, i) => i);
    return q ? idx.filter(i => dataset?.columns.some(c => String(rows[i][c] ?? "").toLowerCase().includes(q))) : idx;
  }, [rows, search, dataset]);
  const pageRows = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));

  const saveData = async () => {
    if (!dataset || !draftRows) return;
    try {
      await saveFullDataset(owner,dataset.cleanedRows?`${dataset.id}:cleaned`:dataset.id,dataset.columns,draftRows);
      saveDataset(dataset.cleanedRows
        ? { id: dataset.id, name: dataset.name, columns: dataset.columns, rows: dataset.rows, rowCount: dataset.rowCount, cleanedRows: draftRows }
        : { id: dataset.id, name: dataset.name, columns: dataset.columns, rows: draftRows, rowCount: Math.max(dataset.rowCount ?? 0, draftRows.length) || null });
      setDraftRows(null);
      toast.success("Changes saved", { description: "Your dashboard now uses the edited data." });
    } catch {
      toast.error("Couldn't save changes", { description: "Your browser's storage for this site is full. Remove an older dataset and try again." });
    }
  };

  const reimportFull=async(file:File)=>{if(!dataset)return;const id=dataset.id,capturedOwner=owner;setImporting(true);try{let columns:string[]=[],sample:Row[]=[],count=0;if(/\.csv$/i.test(file.name)){const r=await importFullCSV(file,capturedOwner,id,()=>{});columns=r.columns;sample=r.sample;count=r.count;}else{let full:Row[]=[];if(/\.json$/i.test(file.name)){const parsed=JSON.parse(await file.text());if(!Array.isArray(parsed))throw new Error("JSON must contain an array of records");full=parsed;}else if(/\.xlsx?$/i.test(file.name)){const workbook=XLSX.read(await file.arrayBuffer(),{type:"array"});for(const name of workbook.SheetNames){const sheet=workbook.Sheets[name];if(sheet)for(const r of XLSX.utils.sheet_to_json<Row>(sheet,{raw:false}))full.push({...r,...(workbook.SheetNames.length>1?{__sheet:name}:{})});}}else throw new Error("Use CSV, Excel or JSON");columns=[...new Set(full.flatMap(r=>Object.keys(r)))];count=full.length;if(!count)throw new Error("No records found");await saveFullDataset(capturedOwner,id,columns,full);sample=full.slice(0,2000);}if(getDatasetOwner()!==capturedOwner)throw new Error("Account changed. Reload your dataset.");saveDataset({id,name:dataset.name,columns,rows:sample,rowCount:count});toast.success(`All ${count.toLocaleString()} rows stored in this browser`);}catch(e){toast.error(e instanceof Error?e.message:"Full import failed")}finally{setImporting(false)}};

  if (!dataset) return (
    <main className="max-w-xl mx-auto px-6 py-20 text-center">
      <SEO title="Dashboard Studio | SpaceForge" description="Build your own dashboard with KPI cards and charts." />
      <LayoutGrid className="h-10 w-10 mx-auto text-muted-foreground" />
      <h1 className="mt-4 text-2xl font-semibold">Load a dataset to build a dashboard</h1>
      <p className="mt-2 text-muted-foreground">Upload a spreadsheet or open the sample data, then come back to add your own KPI cards and charts.</p>
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild><Link to="/data-agent?tab=upload">Upload data</Link></Button>
        <Button asChild variant="outline"><Link to="/data-agent?tab=upload&demo=true">Use sample data</Link></Button>
      </div>
    </main>
  );

  const sampled = dataset.rowCount && dataset.rowCount > dataset.rows.length;

  return (
    <main className="px-4 sm:px-6 py-6 max-w-[1400px] mx-auto">
      <SEO title="Dashboard Studio | SpaceForge" description="Build your own dashboard with KPI cards and charts." />
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard Studio</h1>
          <p className="text-sm text-muted-foreground">Build your own dashboard and edit your data. Numbers are calculated directly from your rows.</p>
        </div>
        <Select value={dataset.id} onValueChange={id => setActiveDataset(id)}>
          <SelectTrigger className="w-full sm:w-64" aria-label="Dataset"><SelectValue /></SelectTrigger>
          <SelectContent>{library.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <DatasetSettings datasetId={dataset.id} fields={fields} className="mt-4" />

      <div className="mt-4 flex gap-2 border-b border-border" role="tablist">
        {([["dashboard", "My dashboard", LayoutGrid], ["data", "Edit data", Table2]] as const).map(([v, label, Icon]) => (
          <Button variant="ghost" key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
            className={`flex items-center gap-2 px-3 py-2 text-sm -mb-px border-b-2 ${tab === v ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            <Icon className="h-4 w-4" />{label}{v === "data" && draftRows && <Badge variant="secondary">Unsaved</Badge>}
          </Button>
        ))}
      </div>

      {tab === "dashboard" ? (
        <section className="mt-5">
          <div className="flex flex-wrap gap-2 items-center">
            <Select value={dashboardId} onValueChange={setDashboardId}><SelectTrigger className="w-52" aria-label="Dashboard"><SelectValue /></SelectTrigger><SelectContent>{dashboards.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent></Select>
            <Button size="sm" variant="outline" onClick={() => { if (!dashboardLimitHit()) setNewDashboard(true); }}><LayoutGrid className="h-4 w-4 mr-1" />Create dashboard</Button>
            <Button size="sm" onClick={() => openNew("bar")}><Plus className="h-4 w-4 mr-1" />Add visualization</Button>
            <Button size="sm" variant="outline" onClick={() => setAiOpen(true)}><Sparkles className="h-4 w-4 mr-1" />Generate with AI</Button>
            {KINDS.map(k => <Button key={k.v} size="sm" variant={k.v === "kpi" ? "default" : "outline"} onClick={() => openNew(k.v)}><Plus className="h-4 w-4 mr-1" />{k.label}</Button>)}
          </div>
          <input type="file" ref={importInput} className="hidden" accept=".csv,.xlsx,.xls,.json" aria-label="Restore full source file" onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void reimportFull(f)}}/>
          <Button size="sm" variant="outline" className="mt-3" disabled={importing} onClick={()=>importInput.current?.click()}>{importing?"Importing all rows…":"Load / restore full source file"}</Button>
          {fullLibrary.loading&&<p role="status" className="text-sm mt-3">Loading full datasets…</p>}{fullLibrary.error&&<p role="alert" className="text-destructive mt-3">{fullLibrary.error} Re-import the original file; partial results are not certified.</p>}
          <p className="mt-3 text-xs text-muted-foreground">Saved in this browser · {rows.length.toLocaleString()} available rows{sampled ? ` of ${dataset.rowCount?.toLocaleString()} — results cover a partial copy` : ""}</p>
          <DashboardFilters state={globalFilters} rows={rows} fields={fields} onChange={changeFilters}/>
          <EmployeeLinks library={library} state={globalFilters} onChange={changeFilters}/>
          {autoBuild.status === "building" && <div role="status" className="mt-5 flex items-center gap-3 rounded-lg border border-border bg-card p-4 text-sm"><Loader2 className="h-4 w-4 animate-spin" />{autoBuild.message}</div>}
          {autoBuild.status === "done" && <div role="status" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4 text-sm"><span>{autoBuild.message}</span><Button size="sm" variant="ghost" onClick={() => setAutoBuild({ status: "idle", message: "" })}>Dismiss</Button></div>}
          {autoBuild.status === "error" && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm"><span>{autoBuild.message}</span><Button size="sm" variant="outline" onClick={() => { autoStarted.current = ""; setAutoBuild({ status: "idle", message: "" }); setParams(prev => { const next = new URLSearchParams(prev); next.set("auto", "1"); return next; }, { replace: true }); }}>Try again</Button></div>}
          {autoBuild.status === "building" ? null : tiles.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
              <p className="font-medium">Your dashboard is empty</p>
              <Button className="mt-3" onClick={() => openNew("bar")}><Plus className="h-4 w-4 mr-2" />Add first visualization</Button>
            </div>
          ) : (
            <div className="mt-5 grid items-start gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
              {tiles.map((t, i) => {
                const source = library.find(d => d.id === (t.datasetId ?? dataset.id));
                const linked = source ? linkedStudioRows({...source,rows:getEffectiveRows(source)},library.map(d=>({...d,rows:getEffectiveRows(d)})),globalFilters) : null;
                const sourceRows = source ? source.id === dataset.id ? scopedRows : linked?.rows ?? [] : [];
                const sourceFields = source ? source.id === dataset.id ? fields : studioFields(source.columns,sourceRows,source.dateOrder) : [];
                const errs = fullLibrary.loading ? ["Loading full dataset…"] : fullLibrary.error ? [fullLibrary.error] : linked?.error ? [linked.error] : source ? tileErrors(t, sourceFields) : ["Source dataset is no longer available"];
                return (
                  <article key={t.id} className={`rounded-lg border border-border bg-card p-4 ${t.width === "wide" ? "sm:col-span-2 xl:col-span-4" : ["kpi", "statistic"].includes(t.kind) ? "" : "sm:col-span-2"}`}>
                    <header className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-medium text-muted-foreground min-w-0 break-words">{t.title}</h2>
                      <div className="flex shrink-0 flex-wrap justify-end max-w-28">
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Move earlier" disabled={i === 0} onClick={() => commitTiles(moveTile(tiles, t.id, -1))}><ArrowUp className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Move later" disabled={i === tiles.length - 1} onClick={() => commitTiles(moveTile(tiles, t.id, 1))}><ArrowDown className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Edit ${t.title}`} onClick={() => setEditing(t)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Duplicate ${t.title}`} onClick={() => commitTiles(addTile(tiles, { ...t, id: newTileId(), title: `${t.title} copy` }))}><Copy className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Delete ${t.title}`} onClick={() => setDeleteId(t.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`View records ${t.title}`} onClick={()=>setRecordSelection({tile:t})}><ListFilter className="h-3.5 w-3.5"/></Button>
                    </header>
                    {t.description && <p className="mt-2 text-xs text-muted-foreground">{t.description}</p>}
                    {errs.length ? <p className="mt-3 text-sm text-destructive">{errs[0]}. Edit this card to fix it.</p> : <VisualChart tile={t} rows={sourceRows} fields={sourceFields} currency={source?.currency ?? datasetCurrency(source?.id)} onSelect={t.kind === "histogram" ? undefined : (label,series)=>setRecordSelection({tile:t,label,series})} />}
                    <p className="mt-3 text-xs text-muted-foreground">{source?.name ?? "Missing source"} · {t.filters?.length ?? 0} filters · {measureLabel(t.measure)} · {source ? new Date(source.savedAt).toLocaleDateString() : ""}</p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section className="mt-5">
          <div className="flex flex-wrap items-center gap-2">
            <Input className="w-64" placeholder="Search rows…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} aria-label="Search rows" />
            <Button size="sm" variant="outline" onClick={() => { const blank = Object.fromEntries(dataset.columns.map(c => [c, null])); setDraftRows([...rows, blank]); setSearch(""); setPage(Math.floor(rows.length / PAGE)); }}><Plus className="h-4 w-4 mr-1" />Add row</Button>
            <div className="ml-auto flex gap-2">
              <Button size="sm" variant="ghost" disabled={!draftRows} onClick={() => setDraftRows(null)}><Undo2 className="h-4 w-4 mr-1" />Discard</Button>
              <Button size="sm" disabled={!draftRows} onClick={saveData}><Save className="h-4 w-4 mr-1" />Save changes</Button>
            </div>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            {rows.length.toLocaleString()} rows · click any cell to change it. Changes are kept in this browser{sampled ? `; this copy holds ${dataset.rows.length.toLocaleString()} of ${dataset.rowCount?.toLocaleString()} rows` : ""}.
          </p>
          <div className="mt-3 overflow-auto rounded-lg border border-border max-h-[60vh]">
            <table className="text-sm min-w-full">
              <thead className="sticky top-0 bg-muted"><tr><th className="px-2 py-2 text-left text-xs text-muted-foreground">#</th>{dataset.columns.map(c => <th key={c} className="px-2 py-2 text-left font-medium whitespace-nowrap">{c}</th>)}<th /></tr></thead>
              <tbody>
                {pageRows.map(i => (
                  <tr key={i} className="border-t border-border">
                    <td className="px-2 text-xs text-muted-foreground tabular-nums">{i + 1}</td>
                    {dataset.columns.map(c => (
                      <td key={c} className="p-0">
                        <input aria-label={`${c} row ${i + 1}`} className="w-full min-w-[110px] bg-transparent px-2 py-1.5 outline-none focus:bg-accent focus:ring-1 focus:ring-primary"
                          value={rows[i][c] === null || rows[i][c] === undefined ? "" : String(rows[i][c])}
                          onChange={e => setDraftRows(editCell(rows, i, c, e.target.value))} />
                      </td>
                    ))}
                    <td className="px-1"><Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Delete row ${i + 1}`} onClick={() => setDraftRows(rows.filter((_, j) => j !== i))}><Trash2 className="h-3.5 w-3.5" /></Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex items-center justify-end gap-2 text-sm">
            <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Previous</Button>
            <span className="text-muted-foreground">Page {page + 1} of {pages}</span>
            <Button size="sm" variant="outline" disabled={page >= pages - 1} onClick={() => setPage(p => p + 1)}>Next</Button>
          </div>
        </section>
      )}

      {editing && <ManualVisualBuilder key={`${owner}:${dataset.id}:${editing.id}`} initial={editing} library={library} activeId={dataset.id} activeRows={rows} globalFilters={globalFilters} onSave={saveEditing} onClose={()=>setEditing(null)}/>}
      {recordSelection && (()=>{const source=library.find(d=>d.id===(recordSelection.tile.datasetId??dataset.id));const data=source?source.id===dataset.id?scopedRows:linkedStudioRows({...source,rows:getEffectiveRows(source)},library.map(d=>({...d,rows:getEffectiveRows(d)})),globalFilters).rows:[];const info=source?studioFields(source.columns,data):[];return <SupportingRecords {...recordSelection} rows={data} fields={info} onClose={()=>setRecordSelection(null)}/>})()}
      {aiOpen && <AIChartBuilder dataset={dataset} library={library} owner={owner} rows={rows} onSelectDataset={id=>setActiveDataset(id)} onAdd={added=>{const ok=commitTiles(added.reduce((acc,t)=>addTile(acc,{...t,id:newTileId()}),tiles));if(ok)setAiOpen(false);return !!ok;}} onClose={()=>setAiOpen(false)}/>}
      <Dialog open={newDashboard} onOpenChange={setNewDashboard}><DialogContent><DialogHeader><DialogTitle>Create dashboard</DialogTitle></DialogHeader><Input aria-label="Dashboard name" value={dashboardName} onChange={e => setDashboardName(e.target.value)} placeholder="Dashboard name" maxLength={100} /><DialogFooter><Button variant="outline" onClick={() => setNewDashboard(false)}>Cancel</Button><Button disabled={!dashboardName.trim() || fullLibrary.loading} onClick={() => { try { const created = createStudioDashboard(owner, dataset.id, dashboardName); setDashboardId(created.id); setNewDashboard(false); setDashboardName(""); openNew("bar"); } catch (e) { toast.error(e instanceof Error ? e.message : "Dashboard could not be saved"); } }}>Create dashboard</Button></DialogFooter></DialogContent></Dialog>
      <Dialog open={!!deleteId} onOpenChange={o => !o && setDeleteId(null)}><DialogContent><DialogHeader><DialogTitle>Delete this visual?</DialogTitle></DialogHeader><DialogFooter><Button variant="outline" onClick={() => setDeleteId(null)}>Cancel</Button><Button variant="destructive" onClick={() => { if (deleteId && commitTiles(removeTile(tiles, deleteId))) setDeleteId(null); }}>Delete visual</Button></DialogFooter></DialogContent></Dialog>
    </main>
  );
}
