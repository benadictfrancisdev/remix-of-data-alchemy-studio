import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDown, ArrowUp, LayoutGrid, Pencil, Plus, Save, Trash2, Undo2, Table2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import SEO from "@/components/SEO";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { getEffectiveRows, saveDataset, setActiveDataset } from "@/lib/datasetLibrary";
import { inferFields, measureLabel, type Aggregation, type Row } from "@/lib/queryEngine";
import {
  addTile, computeTile, editCell, loadTiles, moveTile, newTileId, removeTile, saveTiles, tileErrors, updateTile,
  type StudioTile, type TileKind,
} from "@/lib/studioLayout";

const KINDS: { v: TileKind; label: string }[] = [
  { v: "kpi", label: "KPI card" }, { v: "bar", label: "Bar chart" }, { v: "line", label: "Line chart" },
  { v: "pie", label: "Pie chart" }, { v: "table", label: "Table" },
];
const AGGS: { v: Aggregation; label: string }[] = [
  { v: "sum", label: "Total" }, { v: "avg", label: "Average" }, { v: "count", label: "Count" },
  { v: "distinct", label: "Distinct" }, { v: "min", label: "Minimum" }, { v: "max", label: "Maximum" },
];
const COLORS = ["hsl(var(--primary))", "hsl(var(--chart-2, 200 80% 50%))", "hsl(var(--chart-3, 160 60% 45%))", "hsl(var(--chart-4, 40 90% 55%))", "hsl(var(--chart-5, 0 70% 60%))", "hsl(var(--muted-foreground))"];
const fmt = (v: number | null) => v === null ? "—" : v.toLocaleString(undefined, { maximumFractionDigits: 2 });
const PAGE = 50;

export default function DashboardStudio() {
  const { dataset, library, owner } = useActiveDataset();
  const baseRows = useMemo(() => dataset ? getEffectiveRows(dataset) : [], [dataset]);
  const [tab, setTab] = useState<"dashboard" | "data">("dashboard");
  const [tiles, setTiles] = useState<StudioTile[]>([]);
  const [editing, setEditing] = useState<StudioTile | null>(null);
  const [draftRows, setDraftRows] = useState<Row[] | null>(null);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => { setTiles(dataset ? loadTiles(owner, dataset.id) : []); setDraftRows(null); setPage(0); }, [dataset?.id, owner]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = draftRows ?? baseRows;
  const fields = useMemo(() => dataset ? inferFields(dataset.columns, rows) : [], [dataset, rows]);

  const commitTiles = (next: StudioTile[]) => { setTiles(next); if (dataset) saveTiles(owner, dataset.id, next); };

  const openNew = (kind: TileKind) => {
    const m = fields.find(f => f.role === "measure");
    const d = fields.find(f => f.role === "dimension");
    setEditing({ id: "", kind, title: "", measure: m ? { field: m.name, agg: "sum" } : { field: fields[0]?.name ?? "", agg: "count" }, dimension: kind === "kpi" ? undefined : d?.name, limit: 12 });
  };
  const saveEditing = () => {
    if (!editing) return;
    const t = { ...editing, title: editing.title.trim() || (editing.dimension && editing.kind !== "kpi" ? `${measureLabel(editing.measure)} by ${editing.dimension}` : measureLabel(editing.measure)) };
    commitTiles(t.id ? updateTile(tiles, t) : addTile(tiles, { ...t, id: newTileId() }));
    setEditing(null);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const idx = rows.map((_, i) => i);
    return q ? idx.filter(i => dataset!.columns.some(c => String(rows[i][c] ?? "").toLowerCase().includes(q))) : idx;
  }, [rows, search, dataset]);
  const pageRows = filtered.slice(page * PAGE, page * PAGE + PAGE);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE));

  const saveData = () => {
    if (!dataset || !draftRows) return;
    try {
      saveDataset(dataset.cleanedRows
        ? { id: dataset.id, name: dataset.name, columns: dataset.columns, rows: dataset.rows, rowCount: dataset.rowCount, cleanedRows: draftRows }
        : { id: dataset.id, name: dataset.name, columns: dataset.columns, rows: draftRows, rowCount: Math.max(dataset.rowCount ?? 0, draftRows.length) || null });
      setDraftRows(null);
      toast.success("Changes saved", { description: "Your dashboard now uses the edited data." });
    } catch {
      toast.error("Couldn't save changes", { description: "Your browser's storage for this site is full. Remove an older dataset and try again." });
    }
  };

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
          <SelectTrigger className="w-64" aria-label="Dataset"><SelectValue /></SelectTrigger>
          <SelectContent>{library.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="mt-4 flex gap-2 border-b border-border" role="tablist">
        {([["dashboard", "My dashboard", LayoutGrid], ["data", "Edit data", Table2]] as const).map(([v, label, Icon]) => (
          <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)}
            className={`flex items-center gap-2 px-3 py-2 text-sm -mb-px border-b-2 ${tab === v ? "border-primary text-foreground font-medium" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            <Icon className="h-4 w-4" />{label}{v === "data" && draftRows && <Badge variant="secondary">Unsaved</Badge>}
          </button>
        ))}
      </div>

      {tab === "dashboard" ? (
        <section className="mt-5">
          <div className="flex flex-wrap gap-2">
            {KINDS.map(k => <Button key={k.v} size="sm" variant={k.v === "kpi" ? "default" : "outline"} onClick={() => openNew(k.v)}><Plus className="h-4 w-4 mr-1" />{k.label}</Button>)}
          </div>
          {tiles.length === 0 ? (
            <div className="mt-6 rounded-lg border border-dashed border-border p-10 text-center">
              <p className="font-medium">Your dashboard is empty</p>
              <p className="text-sm text-muted-foreground mt-1">Add a KPI card or chart above. You can edit, reorder or delete each one anytime.</p>
            </div>
          ) : (
            <div className="mt-5 grid items-start gap-4 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4">
              {tiles.map((t, i) => {
                const errs = tileErrors(t, fields);
                const r = errs.length ? null : computeTile(t, rows, fields);
                return (
                  <article key={t.id} className={`rounded-lg border border-border bg-card p-4 ${t.kind === "kpi" ? "" : "sm:col-span-2"}`}>
                    <header className="flex items-start justify-between gap-2">
                      <h2 className="text-sm font-medium text-muted-foreground">{t.title}</h2>
                      <div className="flex shrink-0">
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Move earlier" disabled={i === 0} onClick={() => commitTiles(moveTile(tiles, t.id, -1))}><ArrowUp className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label="Move later" disabled={i === tiles.length - 1} onClick={() => commitTiles(moveTile(tiles, t.id, 1))}><ArrowDown className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Edit ${t.title}`} onClick={() => setEditing(t)}><Pencil className="h-3.5 w-3.5" /></Button>
                        <Button size="icon" variant="ghost" className="h-7 w-7" aria-label={`Delete ${t.title}`} onClick={() => commitTiles(removeTile(tiles, t.id))}><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </header>
                    {errs.length ? <p className="mt-3 text-sm text-destructive">{errs[0]}. Edit this card to fix it.</p>
                      : t.kind === "kpi" ? <p className="mt-2 text-3xl font-semibold tabular-nums">{fmt(r!.value)}</p>
                      : t.kind === "table" ? (
                        <table className="mt-3 w-full text-sm"><tbody>{r!.data.map(d => <tr key={d.label} className="border-t border-border"><td className="py-1.5">{d.label}</td><td className="py-1.5 text-right tabular-nums">{fmt(d.value)}</td></tr>)}</tbody></table>
                      ) : (
                        <div className="mt-3 h-64">
                          <ResponsiveContainer width="100%" height="100%">
                            {t.kind === "bar" ? (
                              <BarChart data={r!.data}><CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Bar dataKey="value" name={measureLabel(t.measure)} fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} /></BarChart>
                            ) : t.kind === "line" ? (
                              <LineChart data={r!.data}><CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="label" tick={{ fontSize: 11 }} /><YAxis tick={{ fontSize: 11 }} /><Tooltip /><Line dataKey="value" name={measureLabel(t.measure)} stroke="hsl(var(--primary))" strokeWidth={2} dot={false} /></LineChart>
                            ) : (
                              <PieChart><Tooltip /><Pie data={r!.data} dataKey="value" nameKey="label" outerRadius={90} label={{ fontSize: 11 }}>{r!.data.map((_, j) => <Cell key={j} fill={COLORS[j % COLORS.length]} />)}</Pie></PieChart>
                            )}
                          </ResponsiveContainer>
                        </div>
                      )}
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
            {rows.length.toLocaleString()} rows · click any cell to change it. Changes are kept in this browser{sampled ? `; this copy holds ${dataset.rows.length.toLocaleString()} of ${dataset.rowCount!.toLocaleString()} rows` : ""}.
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

      <Dialog open={!!editing} onOpenChange={o => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editing?.id ? "Edit card" : "Add card"}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-3">
              <label className="grid gap-1 text-sm">Title<Input value={editing.title} placeholder="Leave blank for an automatic title" onChange={e => setEditing({ ...editing, title: e.target.value })} /></label>
              <label className="grid gap-1 text-sm">Type
                <Select value={editing.kind} onValueChange={v => setEditing({ ...editing, kind: v as TileKind, dimension: v === "kpi" ? undefined : editing.dimension ?? fields.find(f => f.role === "dimension")?.name })}>
                  <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{KINDS.map(k => <SelectItem key={k.v} value={k.v}>{k.label}</SelectItem>)}</SelectContent>
                </Select></label>
              <div className="grid grid-cols-2 gap-3">
                <label className="grid gap-1 text-sm">Calculation
                  <Select value={editing.measure.agg} onValueChange={v => setEditing({ ...editing, measure: { ...editing.measure, agg: v as Aggregation } })}>
                    <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{AGGS.map(a => <SelectItem key={a.v} value={a.v}>{a.label}</SelectItem>)}</SelectContent>
                  </Select></label>
                <label className="grid gap-1 text-sm">Of column
                  <Select value={editing.measure.field} onValueChange={v => setEditing({ ...editing, measure: { ...editing.measure, field: v } })}>
                    <SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{fields.map(f => <SelectItem key={f.name} value={f.name}>{f.name}</SelectItem>)}</SelectContent>
                  </Select></label>
              </div>
              {editing.kind !== "kpi" && (
                <label className="grid gap-1 text-sm">Group by
                  <Select value={editing.dimension ?? ""} onValueChange={v => setEditing({ ...editing, dimension: v })}>
                    <SelectTrigger><SelectValue placeholder="Choose a column" /></SelectTrigger><SelectContent>{fields.map(f => <SelectItem key={f.name} value={f.name}>{f.name}</SelectItem>)}</SelectContent>
                  </Select></label>
              )}
              {tileErrors(editing, fields).map(e => <p key={e} className="text-sm text-destructive">{e}</p>)}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button onClick={saveEditing} disabled={!editing || tileErrors(editing, fields).length > 0}>{editing?.id ? "Save" : "Add to dashboard"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
