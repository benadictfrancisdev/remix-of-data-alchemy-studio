import { useMemo, useState } from "react";
import { Copy, FileText, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { aiTarget, explainData, fieldsFor, writeReport, type Explained, type WrittenReport } from "@/lib/aiAssist";
import { computeFacts, type InsightFact } from "@/lib/insightFacts";
import { formatNumber } from "@/lib/format";
import { factFigure } from "@/components/insights/InsightsPanel";
import type { Row } from "@/lib/queryEngine";
import type { BriefConfig } from "./briefs";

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

type Run = { status: "idle" } | { status: "loading" } | { status: "note"; message: string } | { status: "explained"; insights: Explained[] } | { status: "report"; report: WrittenReport };

interface Props { config: BriefConfig; data: Row[]; columns: string[] }

/** One older Data tool: calculated results shown at once and free; AI wording on a button press (1 credit). */
export default function AiBrief({ config, data, columns }: Props) {
  const inScope = useMemo(() => (config.kinds ? (f: InsightFact) => config.kinds!.includes(f.kind) : undefined), [config]);
  const facts = useMemo(() => { const every = computeFacts(data, fieldsFor(data, columns)); return inScope ? every.filter(inScope) : every; }, [data, columns, inScope]);
  const [run, setRun] = useState<Run>({ status: "idle" });
  const target = aiTarget();
  const blocked = "reason" in target ? target.reason : "";

  const go = async () => {
    setRun({ status: "loading" });
    try {
      if (config.mode === "report") {
        const report = await writeReport(data, columns);
        setRun(report.usedAI ? { status: "report", report } : { status: "note", message: report.note });
      } else {
        const result = await explainData(data, columns, [], inScope);
        setRun(result.usedAI ? { status: "explained", insights: result.insights } : { status: "note", message: result.note });
      }
    } catch { setRun({ status: "note", message: "AI could not be reached. Your calculated results are shown below; try again in a moment." }); }
  };
  const copy = async (r: WrittenReport) => {
    const text = [r.title, "", r.summary, ...r.sections.flatMap(s => ["", s.heading, s.body, ...s.lines])].join("\n");
    try { await navigator.clipboard.writeText(text); toast.success("Report copied"); } catch { toast.error("The report could not be copied"); }
  };

  return (
    <div className="space-y-6" data-testid="ai-brief">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-semibold tracking-tight">{config.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{config.intro} Based on {formatNumber(data.length)} rows.</p>
        </div>
        <Button onClick={go} disabled={Boolean(blocked) || run.status === "loading" || !facts.length}>
          {run.status === "loading" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : config.mode === "report" ? <FileText className="mr-2 h-4 w-4" /> : <Sparkles className="mr-2 h-4 w-4" />}{config.button}
        </Button>
      </div>
      <p role="status" className="rounded-md border border-border p-3 text-xs text-muted-foreground">{blocked || "Each AI request uses 1 credit. Only the calculated results below are sent, never your rows."}</p>

      {run.status === "loading" && <p role="status" className="text-sm text-muted-foreground">Writing from your calculated results…</p>}
      {run.status === "note" && <div role="alert" className="rounded-md border border-border p-4 text-sm"><p className="font-medium">AI wording was not added</p><p className="mt-1 text-muted-foreground">{run.message}</p></div>}
      {run.status === "explained" && (
        <section aria-label="AI explanations" className="grid gap-4 md:grid-cols-2">
          {run.insights.map((i, n) => (
            <article key={`${i.fact.key}-${n}`} className="space-y-3 rounded-md border border-border bg-card p-4">
              <h3 className="text-base font-medium">{i.title}</h3>
              {config.actionFirst && <p className="text-sm"><span className="text-muted-foreground">Suggested next step: </span>{i.action}</p>}
              <Evidence fact={i.fact} />
              <p className="text-sm text-muted-foreground">{i.explanation}</p>
              {!config.actionFirst && <p className="text-sm"><span className="text-muted-foreground">Suggested next step: </span>{i.action}</p>}
            </article>
          ))}
        </section>
      )}
      {run.status === "report" && (
        <section aria-label="Report" className="space-y-4 rounded-md border border-border bg-card p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h3 className="text-lg font-medium">{run.report.title}</h3>
            <Button variant="outline" size="sm" onClick={() => void copy(run.report)}><Copy className="mr-1 h-4 w-4" />Copy</Button>
          </div>
          <p className="text-sm text-muted-foreground">{run.report.summary}</p>
          {run.report.sections.map((s, n) => (
            <div key={n} className="space-y-2">
              <h4 className="text-sm font-medium">{s.heading}</h4>
              <p className="text-sm text-muted-foreground">{s.body}</p>
              {s.lines.length > 0 && <ul className="space-y-1 text-sm tabular-nums">{s.lines.map(l => <li key={l} className="rounded-md border border-border px-3 py-2">{l}</li>)}</ul>}
            </div>
          ))}
        </section>
      )}

      <section aria-label="Calculated results" className="space-y-3">
        <h3 className="text-base font-medium">Calculated results</h3>
        {facts.length
          ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{facts.slice(0, 60).map(f => <Evidence key={f.key} fact={f} />)}</div>
          : <p className="rounded-md border border-border p-4 text-sm text-muted-foreground">Nothing of this kind was found in this data.</p>}
        {facts.length > 60 && <p className="text-xs text-muted-foreground">Showing 60 of {formatNumber(facts.length)} results.</p>}
      </section>
    </div>
  );
}
