
# Databricks-Grade Output Upgrade — 3 Targeted Fixes

## Problem Diagnosis

### Image 1 — Statistics tab shows raw ` ```json {…} ``` ` blob
**Root cause** (`supabase/functions/data-agent/index.ts` line 3159-3166):
- The edge function asks the model to "Respond with JSON" but **never sets `response_format: { type: "json_object" }`** in the AI gateway request.
- The model wraps output in a markdown ```` ```json ```` fence. The current regex `/```(?:json)?\s*([\s\S]*?)```/` requires a **closing** fence — when the model omits it (common with `gemini-flash-lite` on long outputs) the regex fails, the entire string falls into `{ raw_response: content }`, and the client renders it verbatim.
- Result: "Key Findings" counter shows **0** because `key_findings` was never extracted, and the `raw_response` block dumps the fenced JSON to screen.

### Image 2 — Predictive Forecast chart has unreadable text + meaningless KPIs
**Root causes** (`src/components/data-agent/PredictiveAnalytics.tsx`):
1. The Recharts `Tooltip` uses `hsl(var(--card))` background but the `itemStyle`/`labelStyle` inherit a near-transparent muted color → the "Upper Bound: 2.51 / Lower Bound: 2.15" text appears washed out / barely visible (visible in screenshot).
2. The Legend uses default Recharts grey on a dark theme → "Upper Bound" / "Lower Bound" labels appear dim.
3. The `actual` line is **missing from the chart** because the user's dataset has no time/sequential structure — `last20` resolves to constant or mostly-zero values that get clipped by the y-axis range dominated by forecast bounds (chart x-axis only shows "Period 1, Period 2…", not "Row 1981–2000…").
4. KPI labels are bare numbers without context: `1.5% Up`, `No / None` (Seasonality), `0 / Remaining: 0` (Credits) → looks like an empty error state, not a result. No business interpretation.

### Image 3 — General quality bar
User wants Databricks-tier output: structured cards, no raw JSON, business interpretation, confidence indicators, and consistent visual hierarchy.

---

## Fix Plan

### 1. Force structured JSON from the AI gateway (eliminates raw-JSON dumps everywhere)

**File: `supabase/functions/data-agent/index.ts`**

- Add `response_format: { type: "json_object" }` to **every** AI gateway request body (not just one branch). This is a documented capability of the Lovable AI Gateway and forces the model to emit pure JSON with no markdown fence.
- Harden the parser: try in order
  1. Direct `JSON.parse(content)`
  2. Strip ```` ``` ```` fences (open + optional close) and re-parse
  3. Greedy match of the **outermost** balanced `{…}` and re-parse
  4. Only then fall back to `{ raw_response: content }`
- For `insights` action specifically: if parse still fails, run a **second-pass salvage** — extract bullet points from plain text via regex (`/^[\-•\d\.]\s+(.+)/gm`) and synthesise `{ key_findings: [...] }` so the UI never shows a fenced blob.

### 2. Hide raw_response in the Statistics UI

**File: `src/components/data-agent/AnalysisPanel.tsx`** (line 590-596)

- Currently `raw_response` only renders when `key_findings` is missing — but it shows the full ```` ```json … ``` ```` text.
- Change the fallback: detect if `raw_response` looks like fenced JSON (`/^```\s*json/i.test(raw)`) → strip the fences client-side, attempt one more `JSON.parse`, and merge the parsed object back into the insights state. Only show the raw text if all parsing attempts fail, and even then strip the markdown fence markers before display.

### 3. Predict chart — fix contrast, legend, x-axis, KPIs

**File: `src/components/data-agent/PredictiveAnalytics.tsx`**

- **Tooltip** (line 413-420): add explicit `labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}` and `itemStyle={{ color: "hsl(var(--foreground))" }}`. Increase background opacity with `background: "hsl(var(--popover))"` and add `boxShadow`.
- **Legend** (line 421): add `wrapperStyle={{ color: "hsl(var(--foreground))", fontSize: 12 }}` and `iconType="line"`.
- **Actual data line visibility**: when the dataset has no `date` column, render the last 20 rows of the target column with sequential integer index AND extend the y-domain calculation to include both `actual` and forecast bounds (`yAxisDomain = [min*0.95, max*1.05]`). Add `connectNulls` to the actual line so gaps don't kill it.
- **KPI cards** (line 364-396): replace bare numbers with **business interpretation**:
  - Confidence → "78% Reliable" + small text "Based on N data points"
  - Trend → "↑ 1.5% Growth" + "Modest upward trajectory" 
  - Seasonality → "Not detected" + "Treat as non-cyclical" (instead of "No / None")
  - Credits → hide entirely for anonymous users; show "1 used / N remaining" only for signed-in users
- **Header gradient/colors** stay on-theme (Deep Space cyan), no design system change.

### 4. Universal "Databricks-grade" rendering helper

**New file: `src/lib/aiOutputFormatter.ts`** (~80 lines, pure utility, no UI)

- `parseAIResponse(raw: unknown): { ok: boolean; data: Record<string, unknown>; warnings: string[] }` — single source of truth for cleaning AI JSON responses (strips fences, salvages bullets, validates shape).
- Used by `AnalysisPanel`, `NaturalLanguageEngine`, `HypothesisTestingPanel`, `PredictiveAnalytics`, and `DataChat` so future regressions are contained to one file.
- No new dependencies.

### 5. White-label header text in Predict
- Replace "AI-Powered" badge sub-line "Time-series decomposition, trend analysis, and AI-driven predictions" with "SpaceForge AI · Time-series decomposition, trend, and confidence intervals" to match the existing white-label rule (mem://branding/ai-white-labeling).

---

## Validation Steps

1. **Statistics**: re-run "Run Full Analysis" on the same 2000×10 dataset → Insights tab shows numbered Key Findings cards (count > 0), no ```` ```json ```` text anywhere.
2. **Predict**: tooltip text fully readable; Legend labels visible; actual data line visible alongside forecast; KPIs read like business statements not raw values.
3. **Cross-module**: NLP Engine, Hypothesis Testing, DataChat all benefit from the hardened parser — no more silent fallbacks to "Sorry, can't show output".
4. Confirm `EdgeFunctionStatus` panel still green; total round-trip latency unchanged (response_format does not add cost).

## Files Touched (no new components)

- `supabase/functions/data-agent/index.ts` (response_format + hardened parser, ~30 lines)
- `src/components/data-agent/AnalysisPanel.tsx` (raw_response fallback hardening, ~15 lines)
- `src/components/data-agent/PredictiveAnalytics.tsx` (tooltip/legend/x-axis/KPI copy, ~40 lines)
- `src/lib/aiOutputFormatter.ts` (NEW, ~80 lines)
- `src/components/data-agent/NaturalLanguageEngine.tsx` (use new helper, ~5 lines)
- `src/components/data-agent/HypothesisTestingPanel.tsx` (use new helper, ~5 lines)

No design tokens, layout, or sidebar structure change.
