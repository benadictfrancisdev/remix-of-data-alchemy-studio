

# Fix Predict, NLP Output & Visualize Quality

Three targeted fixes — no design changes.

## 1. Predict feature broken (`PredictiveAnalytics.tsx` + `predictive-forecast` edge function)

**Root causes:**
- Edge function still hard-rejects with **401** when no Firebase token (anonymous fallback never reached, unlike `data-agent`).
- Edge function returns **402** for "Insufficient credits" but client surfaces it as a generic error.
- Edge function returns **400/502** with raw `status` codes — the client `supabase.functions.invoke` treats anything non-2xx as a thrown `FunctionsHttpError` and the inner `res.error` text is never read, so the user sees only "Edge function returned non-2xx".
- Client checks `credits.balance < 4` but server only charges `1` credit → false-block for users with 1–3 credits.

**Fix plan:**
- **`supabase/functions/predictive-forecast/index.ts`**:
  - Mirror `data-agent` pattern: drop the 401 hard-fail; assign `anon_<uuid>` and skip credit check/deduct when anonymous.
  - Always return HTTP **200** for handled errors with `{ ok:false, error, code, http_status }` so the client can read the message.
  - Add lightweight in-memory invocation log + accept `?health=1` GET so the existing **EdgeFunctionStatus** panel can also probe this function.
- **`src/components/data-agent/PredictiveAnalytics.tsx`**:
  - Lower client-side credit gate to `1` to match server.
  - Read `res.ok === false` and surface `res.error` cleanly via toast (no thrown stack trace).
  - Treat empty/short numeric series gracefully (render an inline "Need ≥10 numeric rows" hint instead of failing).

## 2. NLP Engine result not displayed

**Root cause:** `NaturalLanguageEngine.processQuery` only renders messages when `responseData.success === true`. The upgraded `data-agent` now returns the universal envelope shape `{ ok, data, enterprise, ... }` — `success` is often undefined → branch falls through to `catch` and shows the generic local fallback instead of the real AI answer.

**Fix plan:**
- **`src/components/data-agent/NaturalLanguageEngine.tsx`**:
  - Accept any of `responseData.ok`, `responseData.success`, or presence of `responseData.answer`/`responseData.enterprise.headline` as success.
  - Extract answer from (in priority): `responseData.enterprise.headline + insights[].finding`, `responseData.answer`, `responseData.data.summary`, then fallback.
  - Render `enterprise.insights`, `enterprise.recommendations`, and `enterprise.evidence` as structured chips below the assistant bubble (reuse existing `EnterpriseInsightView` collapsed mini-version).
  - Show `enterprise.next_questions` as clickable follow-up suggestion buttons.
  - Replace the hard-coded "GPT-4 powered" footer with neutral wording (per white-label rule).

## 3. Visualize quality (Dashboard / PowerBI / KPI cards / Charts)

**Root cause:** Visualize tab uses only local heuristics (random "trends", static "95% accurate" badges, no AI reasoning). Charts auto-pick xKey=`columns[0]` blindly — yielding meaningless bar charts when col[0] is an ID.

**Fix plan:**
- **New edge action** `data-agent` → `action: "viz_intelligence"`:
  - Input: column profile + sample (50 rows, no PII).
  - Output (UniversalEnvelope): for each KPI → `target`, `delta_pct`, `anomaly`, `narrative`, `recommended_action`; for each chart → `chart_type`, `x`, `y`, `groupBy`, `why_this_chart`, `key_finding`, `confidence`.
- **`src/components/data-agent/VisualizationDashboard.tsx`**:
  - On dataset load (debounced 1s), call the new action once and cache result in state.
  - Replace random `Math.random()` predictions in `generateLocalResponse`-style logic with the real envelope.
  - Auto-select smarter axes: skip ID-like columns (high cardinality + monotonic) and prefer date/time for x when present.
  - Each auto-chart card shows: AI headline + 1-line "why" + confidence badge (real value, not hard-coded 95%).
- **`src/components/data-agent/KPIComparisonCards.tsx`**:
  - Pull AI `narrative` and `recommended_action` from the envelope (when available) — render below the existing sparkline + anomaly badge.
- **`src/components/data-agent/PowerBIDashboard.tsx`**:
  - In `IntentDashboardBuilder` flow, pass the new envelope so generated tiles include AI rationale + drill_to.
  - `PredictiveOverlay` already calls `forecast`; pipe its result into KPI tile subtitle ("Next 30d: ↑12.3% (87% conf.)") instead of just a badge.

## Validation
- Predict: run with admin email + signed-out → both succeed (anon mode for signed-out).
- NLP: ask "summarize this data" — AI answer renders, evidence chips appear.
- Visualize: load `sampleDatasets.ts` retail file → KPI cards show real deltas + AI narrative; Auto-charts skip ID column; PowerBI tiles show forecast subtitle.
- Confirm `EdgeFunctionStatus` panel turns green for both `data-agent` and `predictive-forecast`.

**Files touched (no new files):**
- `supabase/functions/predictive-forecast/index.ts`
- `supabase/functions/data-agent/index.ts` (add `viz_intelligence` action only)
- `src/components/data-agent/PredictiveAnalytics.tsx`
- `src/components/data-agent/NaturalLanguageEngine.tsx`
- `src/components/data-agent/VisualizationDashboard.tsx`
- `src/components/data-agent/KPIComparisonCards.tsx`
- `src/components/data-agent/PowerBIDashboard.tsx`

