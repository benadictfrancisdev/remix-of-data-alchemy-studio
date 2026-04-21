

# Upgrade SpaceForge to Databricks-Grade Output & AI Solutions

Goal: transform every AI/analytics module's **output quality** to match enterprise platforms like Databricks — deep, structured, evidence-backed, decision-ready. No design changes. Pure output + AI reasoning upgrade.

## What changes (output-side only)

### 1. Universal Output Contract
Every AI module returns the same enterprise-grade envelope:

```text
{
  headline: string              // 1-line executive takeaway
  confidence: 0-100             // backed by stats, not vibes
  evidence: [{metric, value, source_column, sample_size}]
  insights: [{
    finding, why_it_matters, magnitude, direction,
    statistical_basis, business_impact_$, confidence
  }]
  recommendations: [{
    action, expected_outcome, effort, priority,
    owner_role, deadline_window, kpi_to_track
  }]
  risks_and_caveats: [...]
  next_questions: [...]         // chain-of-analysis prompts
  drill_down_paths: [...]       // links to related modules
}
```
Applied uniformly to: Stakeholder Report, Full Report, Decision Intelligence, Anomaly Watch, Forecast, Root Cause, Auto-Narrative, CEO Mode, Insight Inbox.

### 2. Stats-First Reasoning Pipeline (Databricks-style)
Every AI call now follows a 4-stage chain inside `supabase/functions/data-agent/index.ts`:

```text
[1] Local Stats Engine    →  hard numbers (means, deltas, correlations, trends, outliers via z/IQR)
[2] Pattern Detector      →  flags significance (p-values, effect size, seasonality)
[3] AI Interpreter        →  explains WHY using only #1 + #2 evidence
[4] Decision Synthesizer  →  ranks actions by Impact × Confidence × Urgency × Reversibility
```
The AI never sees raw rows — only the structured evidence packet. This eliminates hallucinations and matches Databricks AI/BI Genie behavior.

### 3. Module-Specific Output Upgrades

**Stakeholder Report** — adds: Board-ready 1-page summary, MoM/QoQ deltas with significance flags, top-3 risks with $ exposure, top-3 opportunities with $ upside, "What changed since last report" diff, KPI scorecard with trend arrows + targets.

**Full Report (Data Analysis)** — adds: Hypothesis → Test → Result format, EDA section with auto-generated profile (cardinality, skew, missingness per column), correlation matrix with significance, segmentation breakdowns (cohort × metric grid), forecast with confidence intervals + assumption log, executive appendix with methodology + limitations.

**Decision Intelligence** — adds: Each recommendation gets ROI estimate, payback period, success probability, dependency chain, and counter-factual ("if you don't act…").

**Anomaly Watch** — adds: Root-cause hypothesis ranking, blast-radius estimate, similar historical incidents, recommended containment + investigation steps.

**Forecast / Predictive** — adds: Multi-horizon (7d/30d/90d), confidence bands, scenario fork (best/base/worst), key driver attribution, "what would change the forecast" levers.

**KPI Cards** — adds: vs prior period, vs target, sparkline trend, anomaly badge, drill path, contributing factor breakdown.

### 4. Evidence-Backed Output Rules (enforced in prompts)
- Every claim must cite a number + source column
- No generic phrases ("data shows", "performing well") — banned via prompt
- Every insight tagged with confidence + statistical basis
- AI must produce "WHY" + "SO WHAT" + "NOW WHAT" for each finding
- Token cap per section to keep outputs scannable (CEO: 150w, Full: 250w/section, Stakeholder: 200w)

### 5. Cross-Module Intelligence (Genie-style)
- Shared **Insight Memory**: every module reads/writes to a unified findings store so reports cite each other ("As Anomaly Watch flagged on day 3…")
- **Auto-chained analysis**: anomaly → root cause → forecast impact → recommended decision, all returned together
- **Drill-down resolver**: every output line carries a `drill_to` token that the UI uses to deep-link to the source module

## Technical implementation

**Files to modify:**
- `supabase/functions/data-agent/index.ts` — new shared envelope schema, 4-stage pipeline, banned-phrase filter, evidence validator, per-action prompts rewritten with few-shot examples
- `src/lib/statisticsEngine.ts` — extend with significance testing, effect size, seasonality detection, driver attribution
- `src/lib/insightMemory.ts` (new) — unified findings store keyed by datasetName
- `src/components/data-agent/StakeholderReport.tsx` — render new envelope (board summary, KPI scorecard, "what changed" diff)
- `src/components/data-agent/ReportGenerator.tsx` — render Hypothesis→Test→Result blocks, EDA profile, scenario forks
- `src/components/data-agent/DecisionIntelligence.tsx` — render ROI/payback/counter-factual
- `src/components/data-agent/ProactiveAnomalyWatch.tsx` — render root-cause ranking + containment steps
- `src/components/data-agent/AutoMLForecasting.tsx` — render multi-horizon + scenario forks + driver attribution
- `src/components/data-agent/KPIComparisonCards.tsx` — add target, sparkline, anomaly badge, drill path

**Validation:** Test on small (50 rows) + medium (5k rows) CSVs. Each module must return the new envelope, render fully, and complete in under 8s for medium datasets.

**No design changes** — same components, richer content. Existing layout, colors, glassmorphism, sidebar untouched.

