// Shared glue for the older screens (Charts, Full Report, Power BI, Forecast): each one asks
// for AI through the single `ai` service, and every figure it shows is calculated in the browser.
import { auth } from "@/lib/firebase";
import { getActiveDataset } from "@/lib/datasetLibrary";
import { callAI, isAccountDataset } from "@/lib/ai";
import { computeFacts, factsPayload, type InsightFact } from "@/lib/insightFacts";
import { studioFields } from "@/lib/studioFilters";
import { askPayload, tileFromPlan, tileFromQueryPlan } from "@/lib/askPlan";
import { planFromQuestion, type FieldInfo, type Row } from "@/lib/queryEngine";
import { computeTile, type StudioTile } from "@/lib/studioLayout";
import { formatNumber } from "@/lib/format";

const figure = (f: InsightFact) => f.items ? f.items.map(i => `${i.label} ${formatNumber(i.value, { maximumFractionDigits: 2 })}`).join(", ")
  : f.value === null ? "—" : f.unit === "percent" ? `${f.value > 0 ? "+" : ""}${formatNumber(f.value, { maximumFractionDigits: 1 })}%` : formatNumber(f.value, { maximumFractionDigits: 2 });
/** One calculated result as a sentence; the figure always comes from the browser's own calculation. */
export const factLine = (f: InsightFact) => `${f.label}: ${figure(f)}${f.detail ? ` (${f.detail})` : ""}`;
/** The column a result is about, taken from its key ("top.Region" -> "Region"). */
export const factColumn = (f: InsightFact) => f.column ?? f.key.slice(f.key.indexOf(".") + 1);

/** The account dataset AI may be used on, or the plain reason it cannot be used right now. */
export function aiTarget(): { id: string } | { reason: string } {
  if (!auth.currentUser) return { reason: "Sign in to add AI explanations." };
  const id = getActiveDataset()?.id;
  if (!id || !isAccountDataset(id)) return { reason: "This dataset is kept only in this browser, so AI is not available for it." };
  return { id };
}

export const fieldsFor = (rows: Row[], columns: string[]): FieldInfo[] => studioFields(columns, rows, getActiveDataset()?.dateOrder);

export interface Explained { title: string; explanation: string; action: string; fact: InsightFact; line: string }
export interface ExplainResult { facts: InsightFact[]; fields: FieldInfo[]; insights: Explained[]; usedAI: boolean; note: string }

/** Calculates what stands out, then (when AI can be used) asks it to word up to five of those results. One credit. */
export async function explainData(rows: Row[], columns: string[], extra: InsightFact[] = [], only?: (f: InsightFact) => boolean): Promise<ExplainResult> {
  const fields = fieldsFor(rows, columns);
  const every = [...extra, ...computeFacts(rows, fields)];
  const facts = only ? every.filter(only) : every;
  const base = { facts, fields, insights: [] as Explained[], usedAI: false };
  if (!facts.length) return { ...base, note: "There is nothing to calculate from this data yet." };
  const target = aiTarget();
  if ("reason" in target) return { ...base, note: target.reason };
  const response = await callAI("insights", target.id, factsPayload(facts, fields));
  if (response.ok === false) return { ...base, note: response.code === "INSUFFICIENT_CREDITS" ? "You have used all of this month's AI credits." : response.message };
  const byKey = new Map(facts.map(f => [f.key, f]));
  const insights = response.data.insights.flatMap(i => { const fact = byKey.get(i.evidenceKey); return fact ? [{ title: i.title, explanation: i.explanation, action: i.suggestedAction, fact, line: factLine(fact) }] : []; });
  return insights.length ? { ...base, insights, usedAI: true, note: "" } : { ...base, note: "AI found nothing more to highlight in these results." };
}

export interface WrittenReport { facts: InsightFact[]; title: string; summary: string; sections: { heading: string; body: string; lines: string[] }[]; usedAI: boolean; note: string }

/** A written report: AI words it, each section lists the browser-calculated figures it rests on. One credit. */
export async function writeReport(rows: Row[], columns: string[]): Promise<WrittenReport> {
  const fields = fieldsFor(rows, columns);
  const facts = computeFacts(rows, fields);
  const base = { facts, title: "", summary: "", sections: [] as WrittenReport["sections"], usedAI: false };
  if (!facts.length) return { ...base, note: "There is nothing to calculate from this data yet." };
  const target = aiTarget();
  if ("reason" in target) return { ...base, note: target.reason };
  const response = await callAI("report", target.id, factsPayload(facts, fields));
  if (response.ok === false) return { ...base, note: response.code === "INSUFFICIENT_CREDITS" ? "You have used all of this month's AI credits." : response.message };
  const byKey = new Map(facts.map(f => [f.key, f]));
  return { facts, title: response.data.title, summary: response.data.summary, usedAI: true, note: "",
    sections: response.data.sections.map(s => ({ heading: s.heading, body: s.body, lines: s.evidenceKeys.flatMap(k => { const f = byKey.get(k); return f ? [factLine(f)] : []; }) })) };
}

export interface Answered { text: string; tile: StudioTile | null; fields: FieldInfo[]; usedAI: boolean; note: string }

const BROAD = /insight|trend|pattern|stand(s)? out|summar|overview|risk|finding|anomal|unusual|quality|drives?|why\b/i;

function describeTile(tile: StudioTile, rows: Row[], fields: FieldInfo[]): string {
  const result = computeTile(tile, rows, fields);
  const n = (v: number | null) => (v === null ? "—" : formatNumber(v, { maximumFractionDigits: 2 }));
  if (!tile.dimension) return `${tile.title}: ${n(result.value)}`;
  const points = result.data.slice(0, 10).map(d => `${d.label} ${n(d.value)}`);
  return points.length ? `${tile.title}\n${points.join("\n")}` : `${tile.title}: no rows match.`;
}

/**
 * Answers a typed question. Broad questions get the calculated highlights (worded by AI when available);
 * specific ones become a query the browser runs on the full rows. One credit when AI is used.
 */
export async function answerQuestion(question: string, rows: Row[], columns: string[]): Promise<Answered> {
  const q = question.trim();
  const fields = fieldsFor(rows, columns);
  const none = { tile: null, fields, usedAI: false };
  if (!rows.length || !fields.length) return { ...none, text: "There is no data to answer from yet.", note: "" };
  if (BROAD.test(q)) {
    const r = await explainData(rows, columns);
    if (r.usedAI) return { ...none, usedAI: true, note: "", text: r.insights.map(i => `${i.title}\n${i.line}\n${i.explanation} ${i.action}`).join("\n\n") };
    const lines = r.facts.filter(f => f.kind !== "missing").slice(0, 6).map(factLine);
    return { ...none, note: r.note, text: `${lines.length ? `Calculated from your data:\n${lines.join("\n")}` : "Nothing stands out in this data."}${r.note ? `\n\n${r.note}` : ""}` };
  }
  const local = (reason: string): Answered => {
    const attempt = planFromQuestion(q, fields);
    const built = attempt.plan ? tileFromQueryPlan(attempt.plan, fields, "local") : { tile: null, errors: attempt.errors };
    if (built.tile) return { ...none, tile: built.tile, note: reason, text: `${describeTile(built.tile, rows, fields)}\n\n${reason} This answer was worked out with built-in rules.` };
    return { ...none, note: reason, text: `${reason} ${built.errors[0] ?? "Try naming a column from your data."}` };
  };
  const target = aiTarget();
  if ("reason" in target) return local(target.reason);
  const response = await callAI("ask", target.id, askPayload(q, fields));
  if (response.ok === false) return local(response.code === "INSUFFICIENT_CREDITS" ? "You have used all of this month's AI credits." : response.message);
  if ("cannotAnswer" in response.data) return { ...none, usedAI: true, note: "", text: response.data.cannotAnswer };
  const built = tileFromPlan(response.data, fields, target.id);
  if (!built.tile) return { ...none, usedAI: true, note: "", text: built.errors[0] ?? "That question could not be matched to your columns." };
  return { ...none, tile: built.tile, usedAI: true, note: "", text: describeTile(built.tile, rows, fields) };
}
