import { useMemo, useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { aiTarget, explainData, fieldsFor, type Explained } from "@/lib/aiAssist";
import { compareGroups } from "@/lib/groupTest";
import type { InsightFact } from "@/lib/insightFacts";
import { formatNumber } from "@/lib/format";
import type { Row } from "@/lib/queryEngine";

interface Props { data: Row[]; columns: string[] }
type Run = { status: "idle" } | { status: "loading" } | { status: "note"; message: string } | { status: "done"; insight: Explained };
const n2 = (v: number) => formatNumber(v, { maximumFractionDigits: 2 });

/** Hypothesis: is the average of a number column really different between groups? Calculated in the browser. */
export default function GroupComparison({ data, columns }: Props) {
  const fields = useMemo(() => fieldsFor(data, columns), [data, columns]);
  const numeric = fields.filter(f => f.type === "number").map(f => f.name);
  const categories = fields.filter(f => f.type === "text").map(f => f.name);
  const [value, setValue] = useState(numeric[0] ?? "");
  const [group, setGroup] = useState(categories[0] ?? "");
  const [run, setRun] = useState<Run>({ status: "idle" });
  const attempt = useMemo(() => (value && group ? compareGroups(data, value, group) : null), [data, value, group]);
  const target = aiTarget();
  const blocked = "reason" in target ? target.reason : "";
  const pick = (set: (v: string) => void) => (v: string) => { set(v); setRun({ status: "idle" }); };

  if (!numeric.length || !categories.length) return <p className="rounded-md border border-border p-4 text-sm text-muted-foreground">This test needs one number column and one category column. This dataset does not have both.</p>;

  const explain = async () => {
    if (!attempt?.ok) return;
    const t = attempt.test;
    const fact: InsightFact = {
      key: `compare.${value}.${group}`, kind: "top", unit: "number", column: value,
      label: `Average ${value} by ${group}: chance the difference is random (${t.method})`, value: Math.round(t.pValue * 10000) / 10000,
      detail: `${t.groups.map(g => `${g.name} ${n2(g.mean)} from ${g.n} rows`).join("; ")}; ${t.clear ? "difference is statistically clear" : "difference could be chance"}`,
    };
    setRun({ status: "loading" });
    try {
      const result = await explainData(data, columns, [fact], f => f.key === fact.key);
      setRun(result.usedAI && result.insights[0] ? { status: "done", insight: result.insights[0] } : { status: "note", message: result.note });
    } catch { setRun({ status: "note", message: "AI could not be reached. The calculated result is shown below; try again in a moment." }); }
  };

  return (
    <div className="space-y-6" data-testid="group-comparison">
      <div>
        <h2 className="text-xl font-semibold tracking-tight">Hypothesis</h2>
        <p className="mt-1 text-sm text-muted-foreground">Check whether an average really differs between groups, or could be chance. Calculated from {formatNumber(data.length)} rows.</p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="min-w-[12rem] flex-1 space-y-1 text-sm"><span className="text-muted-foreground">Number to compare</span>
          <Select value={value} onValueChange={pick(setValue)}><SelectTrigger aria-label="Number to compare"><SelectValue /></SelectTrigger><SelectContent>{numeric.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></label>
        <label className="min-w-[12rem] flex-1 space-y-1 text-sm"><span className="text-muted-foreground">Groups</span>
          <Select value={group} onValueChange={pick(setGroup)}><SelectTrigger aria-label="Groups"><SelectValue /></SelectTrigger><SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select></label>
        <Button onClick={explain} disabled={Boolean(blocked) || !attempt?.ok || run.status === "loading"}>{run.status === "loading" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}Explain with AI</Button>
      </div>
      <p role="status" className="rounded-md border border-border p-3 text-xs text-muted-foreground">{blocked || "Explaining uses 1 AI credit. Only the calculated result is sent, never your rows."}</p>

      {attempt && attempt.ok === false && <p role="alert" className="rounded-md border border-border p-4 text-sm">{attempt.error}</p>}
      {attempt?.ok && (
        <section aria-label="Test result" className="space-y-4">
          <div className="rounded-md border border-border bg-card p-4">
            <p className="text-base font-medium">{attempt.test.clear ? `Average ${value} differs between ${group} groups.` : `No clear difference in average ${value} between ${group} groups.`}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {attempt.test.method}; chance of seeing a difference this large if the groups were the same: {attempt.test.pValue < 0.0001 ? "under 0.01%" : `${n2(attempt.test.pValue * 100)}%`}.
              {attempt.test.skipped > 0 && ` ${formatNumber(attempt.test.skipped)} rows without a number or group were left out.`} This shows a difference, not its cause.
            </p>
          </div>
          <div className="overflow-x-auto rounded-md border border-border">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-muted-foreground"><th className="p-3 font-normal">{group}</th><th className="p-3 text-right font-normal">Rows</th><th className="p-3 text-right font-normal">Average</th><th className="p-3 text-right font-normal">Spread</th></tr></thead>
              <tbody>{attempt.test.groups.map(g => <tr key={g.name} className="border-t border-border"><td className="p-3">{g.name}</td><td className="p-3 text-right tabular-nums">{formatNumber(g.n)}</td><td className="p-3 text-right tabular-nums">{n2(g.mean)}</td><td className="p-3 text-right tabular-nums">{n2(g.sd)}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}
      {run.status === "note" && <div role="alert" className="rounded-md border border-border p-4 text-sm"><p className="font-medium">AI wording was not added</p><p className="mt-1 text-muted-foreground">{run.message}</p></div>}
      {run.status === "done" && (
        <article aria-label="AI explanation" className="space-y-2 rounded-md border border-border bg-card p-4">
          <h3 className="text-base font-medium">{run.insight.title}</h3>
          <p className="text-sm text-muted-foreground">{run.insight.explanation}</p>
          <p className="text-sm"><span className="text-muted-foreground">Suggested next step: </span>{run.insight.action}</p>
        </article>
      )}
    </div>
  );
}
