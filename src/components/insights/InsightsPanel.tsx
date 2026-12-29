import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Copy, FileText, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadingState } from "@/components/spaceforge";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { useFullStudioLibrary } from "@/hooks/useFullStudioLibrary";
import { getEffectiveRows, getDatasetVersion } from "@/lib/datasetLibrary";
import { studioFields } from "@/lib/studioFilters";
import { formatNumber } from "@/lib/format";
import { callAI, isAccountDataset } from "@/lib/ai";
import { computeFacts, factsPayload, type FactKind, type InsightFact } from "@/lib/insightFacts";
import type { Insight, ReportAnswer } from "../../../supabase/functions/ai/contract";

type Run<T> = { status: "idle" } | { status: "loading" } | { status: "error"; message: string } | { status: "done"; data: T };

const GROUPS: { kind: FactKind; title: string }[] = [
  { kind: "total", title: "Totals" },
  { kind: "change", title: "Latest period compared with the one before" },
  { kind: "top", title: "Top categories" },
  { kind: "bottom", title: "Bottom categories" },
  { kind: "outliers", title: "Unusual values" },
  { kind: "missing", title: "Missing values" },
];

/** The figure exactly as the browser calculated it. */
export function factFigure(f: InsightFact): string {
  if (f.value === null) return "—";
  if (f.unit === "percent") return `${f.value > 0 ? "+" : ""}${formatNumber(f.value, { maximumFractionDigits: 1 })}%`;
  return formatNumber(f.value, { maximumFractionDigits: 2 });
}

function Evidence({ fact }: { fact: InsightFact }) {
  return (
    <div className="rounded-md border border-border p-3">
      <p className="text-xs text-muted-foreground">{fact.label}</p>
      {fact.items
        ? <ul className="mt-2 space-y-1 text-sm">{fact.items.map(i => <li key={i.label} className="flex justify-between gap-4"><span className="min-w-0 truncate">{i.label}</span><span className="tabular-nums">{formatNumber(i.value, { maximumFractionDigits: 2 })}</span></li>)}</ul>
        : <p className="mt-1 text-xl font-semibold tabular-nums">{factFigure(fact)}</p>}
      {fact.detail && <p className="mt-1 text-xs text-muted-foreground">{fact.detail}</p>}
    </div>
  );
}

/** Insights: the browser calculates every figure from the full rows; AI only words what they show. */
function InsightsPanelContent() {
  const { dataset, library, owner } = useActiveDataset();
  const full = useFullStudioLibrary(owner, library);
  const active = full.items.find(d => d.id === dataset?.id) ?? dataset;
  const rows = useMemo(() => (active ? getEffectiveRows(active) : []), [active]);
  const fields = useMemo(() => (active ? studioFields(active.columns, rows, active.dateOrder) : []), [active, rows]);
  const facts = useMemo(() => (full.loading ? [] : computeFacts(rows, fields)), [rows, fields, full.loading]);
  const byKey = useMemo(() => new Map(facts.map(f => [f.key, f])), [facts]);
  const [insights, setInsights] = useState<Run<Insight[]>>({ status: "idle" });
  const [report, setReport] = useState<Run<ReportAnswer>>({ status: "idle" });
  const datasetId = dataset?.id;

  useEffect(() => { setInsights({ status: "idle" }); setReport({ status: "idle" }); }, [datasetId, owner]);

  if (!dataset) return <EmptyState title="No data yet" description="Upload a file or try the sample data to see what stands out in it." action={<Button asChild><Link to="/data-agent?tab=upload">Upload a file</Link></Button>} />;
  if (full.loading) return <LoadingState label="Calculating from your data" />;

  if (full.error) return <div role="alert" className="rounded-md border border-border p-4 text-sm">Your full data could not be loaded. Try reloading the page or re-uploading the original file.</div>;
  if (active?.rowCount != null && rows.length < active.rowCount) return <div role="alert" className="rounded-md border border-border p-4 text-sm">Only {formatNumber(rows.length)} of {formatNumber(active.rowCount)} rows are available in this browser. Re-upload the original file to calculate from the full dataset.<Button asChild variant="outline" className="mt-3"><Link to="/data-agent?tab=upload">Upload a file</Link></Button></div>;
  if (!rows.length || !facts.length) return <EmptyState title="Nothing to calculate yet" description="This dataset has no rows. Upload a file that contains data." action={<Button asChild><Link to="/data-agent?tab=upload">Upload a file</Link></Button>} />;

  const blocked = owner === "guest" ? "Sign in to have AI explain these results." : !isAccountDataset(dataset.id) ? "AI explanations work with datasets saved to your account. This one is kept only in this browser, so the calculated results are shown below." : "";
  const busy = insights.status === "loading" || report.status === "loading";

  const explain = async () => {
    setInsights({ status: "loading" });
    const response = await callAI("insights", dataset.id, factsPayload(facts, fields));
    if (response.ok === false) return setInsights({ status: "error", message: response.message });
    setInsights({ status: "done", data: response.data.insights.filter(i => byKey.has(i.evidenceKey)) });
  };
  const write = async () => {
    setReport({ status: "loading" });
    const response = await callAI("report", dataset.id, factsPayload(facts, fields));
    if (response.ok === false) return setReport({ status: "error", message: response.message });
    setReport({ status: "done", data: response.data });
  };
  const copyReport = async (r: ReportAnswer) => {
    const figure = (k: string) => { const f = byKey.get(k); return f ? `${f.label}: ${f.items ? f.items.map(i => `${i.label} ${formatNumber(i.value)}`).join(", ") : factFigure(f)}` : ""; };
    const text = [r.title, "", r.summary, ...r.sections.flatMap(s => ["", s.heading, s.body, ...s.evidenceKeys.map(figure).filter(Boolean)])].join("\n");
    try { await navigator.clipboard.writeText(text); toast.success("Report copied"); } catch { toast.error("The report could not be copied"); }
  };

  return (
    <div className="space-y-8" data-testid="insights-panel">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Insights</h1>
          <p className="mt-1 text-sm text-muted-foreground">Calculated from all {formatNumber(rows.length)} rows of {dataset.name}.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={explain} disabled={Boolean(blocked) || busy}>{insights.status === "loading" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}Explain with AI</Button>
          <Button variant="outline" onClick={write} disabled={Boolean(blocked) || busy}>{report.status === "loading" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileText className="mr-2 h-4 w-4" />}Write a report</Button>
        </div>
      </div>
      {blocked ? <p role="status" className="rounded-md border border-border p-3 text-xs text-muted-foreground">{blocked}</p> : <p className="text-xs text-muted-foreground">Each AI request uses 1 credit. Only the calculated results below are sent, never your rows or any email, phone or name column.</p>}

      {insights.status === "loading" && <LoadingState label="Writing your insights" />}
      {insights.status === "error" && <div role="alert" className="rounded-md border border-border p-4 text-sm"><p className="font-medium">Insights could not be written</p><p className="mt-1 text-muted-foreground">{insights.message}</p><Button className="mt-3" variant="outline" size="sm" onClick={explain}>Try again</Button></div>}
      {insights.status === "done" && (insights.data.length === 0
        ? <p role="status" className="rounded-md border border-border p-4 text-sm text-muted-foreground">AI found nothing worth highlighting in these results.</p>
        : <section aria-label="AI insights" className="grid gap-4 md:grid-cols-2">
            {insights.data.map((i, n) => (
              <article key={`${i.evidenceKey}-${n}`} className="space-y-3 rounded-md border border-border bg-card p-4">
                <h2 className="text-base font-medium">{i.title}</h2>
                <Evidence fact={byKey.get(i.evidenceKey) as InsightFact} />
                <p className="text-sm text-muted-foreground">{i.explanation}</p>
                <p className="text-sm"><span className="text-muted-foreground">Suggested next step: </span>{i.suggestedAction}</p>
              </article>
            ))}
          </section>)}

      {report.status === "loading" && <LoadingState label="Writing your report" />}
      {report.status === "error" && <div role="alert" className="rounded-md border border-border p-4 text-sm"><p className="font-medium">The report could not be written</p><p className="mt-1 text-muted-foreground">{report.message}</p><Button className="mt-3" variant="outline" size="sm" onClick={write}>Try again</Button></div>}
      {report.status === "done" && (
        <section aria-label="Report" className="space-y-4 rounded-md border border-border bg-card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-lg font-medium">{report.data.title}</h2>
            <Button variant="outline" size="sm" onClick={() => void copyReport(report.data)}><Copy className="mr-1 h-4 w-4" />Copy</Button>
          </div>
          <p className="text-sm text-muted-foreground">{report.data.summary}</p>
          {report.data.sections.map((s, n) => (
            <div key={n} className="space-y-2">
              <h3 className="text-sm font-medium">{s.heading}</h3>
              <p className="text-sm text-muted-foreground">{s.body}</p>
              <div className="grid gap-2 sm:grid-cols-2">{s.evidenceKeys.flatMap(k => byKey.has(k) ? [<Evidence key={k} fact={byKey.get(k) as InsightFact} />] : [])}</div>
            </div>
          ))}
        </section>
      )}

      <section aria-label="Calculated results" className="space-y-6">
        <h2 className="text-base font-medium">Calculated results</h2>
        {GROUPS.map(g => {
          const list = facts.filter(f => f.kind === g.kind);
          return list.length ? (
            <div key={g.kind}>
              <h3 className="text-sm text-muted-foreground">{g.title}</h3>
              <div className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{list.map(f => <Evidence key={f.key} fact={f} />)}</div>
            </div>
          ) : null;
        })}
      </section>
    </div>
  );
}

// Switching dataset or account remounts the page, so an old reply cannot appear on the new data.
export default function InsightsPanel() {
  const { dataset, owner } = useActiveDataset();
  return <InsightsPanelContent key={`${owner}:${dataset ? getDatasetVersion(dataset) : "empty"}`} />;
}
