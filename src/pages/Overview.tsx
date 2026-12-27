import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Upload, MessageSquare, Table2, PanelsTopLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { setActiveDataset, getEffectiveRows, saveDataset } from "@/lib/datasetLibrary";
import { getSampleDataset } from "@/data/sampleDatasets";
import { useAuth } from "@/hooks/useAuth";
import DatasetContextIndicator from "@/components/analytics/DatasetContextIndicator";
import { createAnalysisContext } from "@/lib/analysisContext";
import SEO from "@/components/SEO";
import { toast } from "sonner";

export default function Overview() {
  const { dataset, library } = useActiveDataset();
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [sampleBusy, setSampleBusy] = useState(false);
  const [sampleError, setSampleError] = useState("");
  // Signed-out visitors stay in the browser-only sample path.
  const guest = !loading && !user;
  const trySample = () => {
    if (sampleBusy) return;
    setSampleBusy(true); setSampleError("");
    try {
      const sample = getSampleDataset("sales");
      if (!sample || !sample.data.length) throw new Error("The sample data is missing.");
      saveDataset({ id: "demo-sales", name: sample.name, columns: sample.columns, rows: sample.data, rowCount: sample.data.length });
      navigate(`/data-agent?tab=preview${guest ? "&demo=true" : ""}`);
    } catch (e) {
      setSampleError(e instanceof Error && /quota|storage/i.test(e.message) ? "Your browser storage is full, so the sample could not be loaded. Remove an older dataset below and try again." : `The sample data could not be loaded. ${e instanceof Error ? e.message : ""}`.trim());
      setSampleBusy(false);
    }
  };
  return <main className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-12">
    <SEO title="Workspace overview | SpaceForge" description="Continue your analysis, select a dataset, and inspect your findings in SpaceForge." />
    <p className="text-xs font-medium text-muted-foreground mb-3">YOUR WORKSPACE</p>
    <h1 className="font-semibold">A clearer view of your data.</h1>
    <p className="text-muted-foreground mt-3 max-w-lg">{dataset ? "Pick up where you left off, or bring in a new dataset." : "Start with a spreadsheet. Your questions, findings and reports come together here."}</p>
    <div className="flex flex-wrap gap-3 mt-6">
      <Button asChild variant="hero"><Link to={`/data-agent?tab=upload${guest ? "&demo=true" : ""}`}><Upload className="h-4 w-4" /> Upload a file</Link></Button>
      <Button variant="outline" onClick={trySample} disabled={sampleBusy}>{sampleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{sampleBusy ? "Loading sample…" : "Try sample data"}{!sampleBusy && <ArrowRight className="h-4 w-4" />}</Button>
    </div>
    <p className="mt-3 text-xs text-muted-foreground">CSV, Excel (XLSX) or JSON.</p>
    {sampleError && <p role="alert" className="mt-3 text-sm text-destructive">{sampleError}</p>}
    {dataset && <section className="mt-10 border-t border-border pt-7"><h2 className="font-semibold text-lg">Continue with {dataset.name}</h2><DatasetContextIndicator context={createAnalysisContext({ ...dataset, rows: getEffectiveRows(dataset), state: dataset.state })} /><div className="flex flex-wrap gap-2 mt-3">{[{to:"/data-agent?tab=preview",label:"Inspect data",icon:Table2},{to:"/data-agent?tab=chat",label:"Ask a question",icon:MessageSquare},{to:"/studio",label:"Open dashboards",icon:PanelsTopLeft}].map(a => <Button key={a.to} asChild variant="outline"><Link to={a.to}><a.icon className="h-4 w-4" />{a.label}</Link></Button>)}</div></section>}
    <section className="mt-10 border-t border-border pt-7"><div className="flex justify-between items-center gap-3"><h2 className="text-lg font-semibold">Recent datasets</h2><span className="text-xs text-muted-foreground">This browser</span></div>
      {library.length ? <ul className="mt-4 divide-y divide-border">{[...library].sort((a,b)=>b.savedAt-a.savedAt).map(d => <li key={d.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0"><p className="font-medium break-words">{d.name}</p><p className="text-xs text-muted-foreground mt-1">{getEffectiveRows(d).length.toLocaleString()} available rows · {d.columns.length} columns · {d.state === "cleaned" ? "Cleaned browser copy" : "Raw browser copy"}</p></div><Button variant="outline" size="sm" onClick={() => {try {setActiveDataset(d.id);}catch(e){toast.error(e instanceof Error ? e.message : "Could not select dataset");}}} disabled={dataset?.id===d.id}>{dataset?.id===d.id ? "Selected" : "Select"}</Button></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground py-6">No datasets in this browser yet.</p>}
    </section>
  </main>;
}