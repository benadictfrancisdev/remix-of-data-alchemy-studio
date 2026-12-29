import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Loader2, Plus, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState, ErrorState, LoadingState } from "@/components/spaceforge";
import VisualChart, { formatValue } from "@/components/studio/VisualChart";
import { useActiveDataset } from "@/hooks/useActiveDataset";
import { useFullStudioLibrary } from "@/hooks/useFullStudioLibrary";
import { getEffectiveRows, getDatasetVersion } from "@/lib/datasetLibrary";
import { studioFields } from "@/lib/studioFilters";
import { measureLabel, planFromQuestion } from "@/lib/queryEngine";
import { addTile, computeTile, newTileId, type StudioTile } from "@/lib/studioLayout";
import { countStudioDashboards, loadDashboardTiles, saveDashboardTiles } from "@/lib/studioDashboards";
import { currentPlan, dashboardLimitReached, notifyPlanLimit } from "@/lib/planLimits";
import { formatNumber } from "@/lib/format";
import { callAI, isAccountDataset } from "@/lib/ai";
import { askPayload, exampleQuestions, tileFromPlan, tileFromQueryPlan } from "@/lib/askPlan";

type Answer =
  | { status: "idle" }
  | { status: "asking"; question: string }
  | { status: "cannot"; question: string; reason: string }
  | { status: "error"; question: string; message: string }
  | { status: "done"; question: string; tile: StudioTile; note: string; saved: boolean };

const OP_WORD: Record<string, string> = { eq: "is", neq: "is not", gt: "is greater than", lt: "is less than", contains: "contains", between: "is between", in: "is one of", isnull: "is empty", notnull: "is not empty" };
const AGG_WORD: Record<string, string> = { sum: "Sum", avg: "Average", count: "Count", min: "Minimum", max: "Maximum", distinct: "Distinct count", median: "Median", stddev: "Standard deviation" };

/** Ask: a question becomes a query definition; the browser calculates the answer from the full rows. */
function AskPanelContent() {
  const { dataset, library, owner } = useActiveDataset();
  const full = useFullStudioLibrary(owner, library);
  const active = full.items.find(d => d.id === dataset?.id) ?? dataset;
  const rows = useMemo(() => (active ? getEffectiveRows(active) : []), [active]);
  const fields = useMemo(() => (active ? studioFields(active.columns, rows, active.dateOrder) : []), [active, rows]);
  const examples = useMemo(() => exampleQuestions(fields), [fields]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<Answer>({ status: "idle" });
  const datasetId = dataset?.id;

  useEffect(() => { setAnswer({ status: "idle" }); setQuestion(""); }, [datasetId, owner]);

  const result = useMemo(() => (answer.status === "done" ? computeTile(answer.tile, rows, fields) : null), [answer, rows, fields]);

  if (!dataset) return <EmptyState title="No data yet" description="Upload a file or try the sample data, then ask questions about it here." action={<Button asChild><Link to="/data-agent?tab=upload">Upload a file</Link></Button>} />;
  if (full.loading) return <LoadingState label="Loading your data" />;

  if (full.error) return <div role="alert" className="rounded-md border border-border p-4 text-sm">Your full data could not be loaded. Try reloading the page or re-uploading the original file.</div>;
  if (active?.rowCount != null && rows.length < active.rowCount) return <div role="alert" className="rounded-md border border-border p-4 text-sm">Only {formatNumber(rows.length)} of {formatNumber(active.rowCount)} rows are available in this browser. Re-upload the original file to calculate from the full dataset.<Button asChild variant="outline" className="mt-3"><Link to="/data-agent?tab=upload">Upload a file</Link></Button></div>;
  if (!rows.length || !fields.length) return <EmptyState title="This dataset has no rows" description="Upload a file that contains data to ask questions about it." action={<Button asChild><Link to="/data-agent?tab=upload">Upload a file</Link></Button>} />;

  const ask = async (text: string) => {
    const q = text.trim();
    if (!q || answer.status === "asking") return;
    setQuestion(q);
    setAnswer({ status: "asking", question: q });
    const id = dataset.id;
    // Built-in rules answer when AI cannot be used; the calculation is the same either way.
    const local = (reason: string) => {
      const attempt = planFromQuestion(q, fields);
      const built = attempt.plan ? tileFromQueryPlan(attempt.plan, fields, id) : { tile: null, errors: attempt.errors };
      if (built.tile) setAnswer({ status: "done", question: q, tile: built.tile, note: `${reason} This answer was worked out with built-in rules instead.`, saved: false });
      else setAnswer({ status: "error", question: q, message: `${reason} ${built.errors[0] ?? "Try naming a column from your data."}` });
    };
    if (owner === "guest") return local("Sign in to ask with AI.");
    if (!isAccountDataset(id)) return local("AI works with datasets saved to your account, and this one is kept only in this browser.");
    const response = await callAI("ask", id, askPayload(q, fields));
    if (response.ok === false) {
      if (response.code === "INSUFFICIENT_CREDITS") return local("You have used all of this month's AI credits.");
      return local(response.message);
    }
    if ("cannotAnswer" in response.data) return setAnswer({ status: "cannot", question: q, reason: response.data.cannotAnswer });
    const built = tileFromPlan(response.data, fields, id);
    if (!built.tile) return setAnswer({ status: "error", question: q, message: built.errors[0] ?? "That question could not be matched to your columns." });
    setAnswer({ status: "done", question: q, tile: built.tile, note: "", saved: false });
  };

  const submit = (e: FormEvent) => { e.preventDefault(); void ask(question); };

  const save = () => {
    if (answer.status !== "done") return;
    try {
      const existing = loadDashboardTiles(owner, dataset.id, "default");
      const plan = currentPlan();
      if (!existing.length && dashboardLimitReached(plan, countStudioDashboards(owner, library.map(d => d.id)))) {
        notifyPlanLimit({ limit: "max_dashboards", max: plan?.max_dashboards ?? null, plan: plan?.id ?? "free" });
        return;
      }
      saveDashboardTiles(owner, dataset.id, "default", addTile(existing, { ...answer.tile, id: newTileId() }));
      setAnswer({ ...answer, saved: true });
      toast.success("Saved to your dashboard");
    } catch {
      toast.error("This could not be saved", { description: "Your browser storage is full. Your dashboard is unchanged." });
    }
  };

  const tile = answer.status === "done" ? answer.tile : null;
  return (
    <div className="space-y-6" data-testid="ask-panel">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Ask</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ask a question about {dataset.name}. The answer is calculated from all {formatNumber(rows.length)} rows.</p>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
        <Input aria-label="Your question" value={question} onChange={e => setQuestion(e.target.value)} maxLength={500} placeholder="Ask a question about your data" className="flex-1" />
        <Button type="submit" disabled={!question.trim() || answer.status === "asking"}>
          {answer.status === "asking" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}Ask
        </Button>
      </form>

      {examples.length > 0 && (
        <div>
          <p className="text-xs text-muted-foreground">Try one of these</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {examples.map(q => <Button key={q} type="button" variant="outline" size="sm" className="h-auto whitespace-normal py-1.5 text-left" disabled={answer.status === "asking"} onClick={() => void ask(q)}>{q}</Button>)}
          </div>
        </div>
      )}

      {answer.status === "idle" && <p className="rounded-md border border-border p-6 text-sm text-muted-foreground">Your answer will appear here as a chart and a table.</p>}
      {answer.status === "asking" && <LoadingState label="Working out your answer" />}
      {answer.status === "cannot" && <div role="status" className="rounded-md border border-border p-6"><h2 className="text-base font-medium">This can't be answered from your data</h2><p className="mt-2 text-sm text-muted-foreground">{answer.reason}</p></div>}
      {answer.status === "error" && <ErrorState title="No answer for that question" description={answer.message} action={<Button variant="outline" onClick={() => void ask(answer.question)}>Try again</Button>} />}

      {tile && result && (
        <section aria-label="Answer" className="space-y-4">
          {answer.status === "done" && answer.note && <p role="status" className="rounded-md border border-border p-3 text-xs text-muted-foreground">{answer.note}</p>}
          <div className="rounded-md border border-border bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-medium">{tile.title}</h2>
                <p className="text-xs text-muted-foreground">{formatNumber(result.matchedRows)} of {formatNumber(rows.length)} rows used</p>
              </div>
              {answer.status === "done" && (answer.saved
                ? <Button asChild variant="outline" size="sm"><Link to="/studio">Open dashboard</Link></Button>
                : <Button size="sm" onClick={save}><Plus className="mr-1 h-4 w-4" />Save to dashboard</Button>)}
            </div>
            <VisualChart tile={tile.kind === "table" ? { ...tile, kind: "bar" } : tile} rows={rows} fields={fields} currency={active?.currency} />
          </div>

          {result.data.length > 0 && (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="p-3 font-medium">{tile.dimension ?? "Measure"}</th><th className="p-3 text-right font-medium">{measureLabel(tile.measure)}</th></tr></thead>
                <tbody>{result.data.map((d, i) => <tr key={`${d.label}-${i}`} className="border-b border-border last:border-0"><td className="p-3">{d.label}</td><td className="p-3 text-right tabular-nums">{formatValue(d.value, tile, active?.currency)}</td></tr>)}</tbody>
              </table>
            </div>
          )}

          <div className="rounded-md border border-border p-4">
            <h3 className="text-sm font-medium">Fields and filters used</h3>
            <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <div><dt className="text-xs text-muted-foreground">Measure</dt><dd>{tile.measure.field}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Calculation</dt><dd>{AGG_WORD[tile.measure.agg] ?? tile.measure.agg}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Grouped by</dt><dd>{tile.dimension ? `${tile.dimension}${tile.dateGrain ? ` (by ${tile.dateGrain})` : ""}` : "Not grouped"}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Order and limit</dt><dd>{tile.sort ? (tile.sort.dir === "desc" ? "Highest first" : "Lowest first") : "Default order"}{tile.dimension ? `, up to ${tile.limit ?? 12} groups` : ""}</dd></div>
              <div className="sm:col-span-2"><dt className="text-xs text-muted-foreground">Filters</dt><dd>{tile.filters?.length ? <ul>{tile.filters.map((f, i) => <li key={i}>{f.field} {OP_WORD[f.op] ?? f.op} {f.value}</li>)}</ul> : "No filters"}</dd></div>
            </dl>
          </div>
        </section>
      )}
    </div>
  );
}

// Switching dataset or account remounts the page, so an old reply cannot appear on the new data.
export default function AskPanel() {
  const { dataset, owner } = useActiveDataset();
  return <AskPanelContent key={`${owner}:${dataset ? getDatasetVersion(dataset) : "empty"}`} />;
}
