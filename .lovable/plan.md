

## Plan: Full Autonomous Intelligence System

### What Already Exists
Many of the 27 steps have partial implementations: AutoIngest, AutoNarrative, AutoExperiment, Causal Discovery, Anomaly Watch, Decision Intelligence, AutoML Forecasting, Memory, Orchestrator, SQL Forge, Scheduled Analysis (ADA Agent), What-If Simulation (founder mode), and various analysis panels.

### The Core Architectural Shift
Replace the current "Choose Cognitive Lens → pick tabs → run analyses manually" flow with:

**Data in → AI runs everything → Human reads unified results**

This requires two major changes:
1. A new **Autonomous Pipeline** that auto-runs on data upload (Schema → Profile → Anomaly → Trend → Narrative → Decisions → Report)
2. A new **Unified Results View** that replaces the landing page with prioritized insights

### Implementation Phases

Given the scope (27 steps), this will be split into **3 implementation rounds**. This plan covers **Round 1** -- the highest-impact structural changes.

---

### Round 1: Autonomous Pipeline + Unified Results View

#### 1. New `AutonomousPipeline` component
Replaces the current upload → manual tab navigation flow. When data lands:
- Runs Schema Intel (existing `AutoIngestPanel` logic, moved to auto-run)
- Runs AutoProfile (new: full statistical profiling -- mean, median, std, skewness, distribution shape, correlation matrix)
- Runs Anomaly Detection (existing `proactive_anomaly_watch` action)
- Runs Trend Intelligence (new action: detects time-indexed columns, computes YoY/MoM/WoW, identifies inflection points)
- Runs AutoNarrative (existing `auto_narrative` action)
- Runs Decision Intelligence (existing `decision_intelligence` action)
- All run in parallel via Promise.allSettled, results merged

#### 2. New `UnifiedResultsView` component
The "3 Priority Insights + Report" summary card. Shows:
- Top 3 prioritized insights (from Insight Prioritisation -- scoring by Impact x Confidence x Urgency)
- Anomaly alerts count + severity
- Forecast summary (if time-series detected)
- Ranked recommendations
- One-click drill-down buttons to existing tabs (Narrative, Anomaly Watch, Forecast, Decisions)

#### 3. New `DataUpload` flow change
After upload, instead of navigating to "preview", navigate to a new `"autonomous"` tab that shows the pipeline running + unified results.

#### 4. New edge function actions
- `auto_profile`: Full statistical profiling (distribution shape, correlation top-5, percentiles)
- `trend_intelligence_auto`: Auto-detect time columns, compute all period comparisons, identify structural breaks
- `insight_prioritisation`: Takes all pipeline outputs, scores and ranks top 3

#### 5. Updated Orchestrator
The existing `WorkflowOrchestrator` becomes the backbone. Enhance it to:
- Run all 6 agents in parallel (not sequential)
- Pass results between agents (anomaly → root cause, causal → forecast)
- Output a unified context object

#### 6. Sidebar simplification
Add a new top-level "AUTONOMOUS" group with just:
- `autonomous_run` (the unified pipeline + results view)
- Keep existing drill-down tabs in collapsible groups below

### Files to Create
- `src/components/data-agent/AutonomousPipeline.tsx` -- orchestrates parallel agent runs on upload
- `src/components/data-agent/UnifiedResultsView.tsx` -- displays prioritized results

### Files to Modify
- `supabase/functions/data-agent/index.ts` -- add `auto_profile`, `trend_intelligence_auto`, `insight_prioritisation` prompts
- `src/pages/DataAgent.tsx` -- add autonomous flow, new tab, updated sidebar
- `src/components/data-agent/DataUpload.tsx` -- trigger autonomous pipeline after upload

### Backend: New Prompts
- **auto_profile**: Returns `{columns_profiled: [{name, mean, median, std, skewness, kurtosis, distribution_shape, percentiles, cardinality}], correlation_matrix: [{col1, col2, r, strength}], top_5_correlations: [...]}` (Flash tier, 2cr)
- **trend_intelligence_auto**: Returns `{time_column, trends: [{column, direction, inflection_points, yoy, mom, wow, structural_breaks}]}` (Flash tier, 2cr)
- **insight_prioritisation**: Takes combined results, returns `{top_insights: [{title, description, impact, confidence, urgency, score, source_agent}], report_ready: true}` (Lite tier, 1cr)

### Total Credit Cost Per Auto-Run
~20 credits for a full autonomous pipeline (profile:2 + anomaly:2 + trend:2 + narrative:5 + decisions:5 + prioritisation:1 + existing schema intel:0)

### What Round 2 & 3 Will Cover
**Round 2**: Segment Discovery Agent, Root Cause Agent, KPI Intelligence Layer, Hypothesis Engine, AutoSQL upgrade (NL→SQL + optimizer + join intelligence)
**Round 3**: Multi-Agent Coordination (shared context object), AutoReport packaging, Scheduled Autonomous Analysis enhancement, persona removal (replace with intent-based routing only)

