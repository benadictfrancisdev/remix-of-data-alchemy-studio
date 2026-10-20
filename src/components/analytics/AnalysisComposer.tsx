import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowUp } from "lucide-react";
import type { ColumnType } from "./inferTypes";

/** Suggestions built only from columns that actually exist in the dataset. */
export function buildSuggestions(columns: string[], types: Record<string, ColumnType>) {
  const num = columns.filter((c) => types[c] === "numeric");
  const date = columns.filter((c) => types[c] === "date");
  const cat = columns.filter((c) => types[c] === "categorical");
  const out: string[] = [];
  if (num[0] && date[0]) out.push(`How has ${num[0]} changed over time?`);
  if (num[0] && cat[0]) out.push(`Which ${cat[0]} has the highest ${num[0]}?`);
  if (num[0]) out.push(`Are there unusual values in ${num[0]}?`);
  if (num[0] && num[1]) out.push(`Is ${num[0]} related to ${num[1]}?`);
  return out.slice(0, 4);
}

export default function AnalysisComposer({ columns, columnTypes }: { columns: string[]; columnTypes: Record<string, ColumnType> }) {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const suggestions = useMemo(() => buildSuggestions(columns, columnTypes), [columns, columnTypes]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    try { sessionStorage.setItem("sf:pendingQuestion", t); } catch { /* storage unavailable */ }
    navigate("/data-agent?tab=chat");
  };

  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <form onSubmit={(e) => { e.preventDefault(); send(q); }} className="flex items-center gap-2">
        <label htmlFor="sf-ask" className="sr-only">Ask a question about this dataset</label>
        <input
          id="sf-ask"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask a question about this dataset…"
          className="min-w-0 flex-1 bg-transparent px-2 py-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <button type="submit" disabled={!q.trim()} aria-label="Ask" className="sf-btn-silver inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-md disabled:opacity-40">
          <ArrowUp className="h-4 w-4" />
        </button>
      </form>
      {suggestions.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 px-2 pb-1">
          {suggestions.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground hover:border-foreground/40 transition-colors">
              {s}
            </button>
          ))}
        </div>
      )}
      <p className="px-2 pt-1 text-xs text-muted-foreground">Opens in Chat for you to review before sending. Charts below are calculated in your browser.</p>
    </div>
  );
}
