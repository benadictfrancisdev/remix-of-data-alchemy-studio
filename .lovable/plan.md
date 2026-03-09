

## Plan: Upgrade Decision Intelligence Layer (Steps 20–22)

### What Exists
- **Insight Prioritisation** (`insight_prioritisation` action): Already scores insights by Impact × Confidence × Urgency. Used in `AutonomousPipeline` and rendered in `UnifiedResultsView`. Needs upgrade to surface top 3 with paired recommendations.
- **Decision Intelligence** (`DecisionIntelligence.tsx`): Manual "Generate Decisions" button. Returns ranked recommendations with impact scores, priorities, evidence, and action templates. Needs upgrade to pair each insight with a recommendation and explain reasoning with ROI ranking.
- **Scenario Simulation** (`ScenarioSimulation.tsx`): Basic variable + slider → 3-5 scenarios. Needs upgrade to accept natural language "What if..." questions, use causal model context, and return structured results with confidence intervals and payback periods.

### What to Build

#### 1. Upgrade Insight Prioritisation — auto-pair recommendations
- Update the `insight_prioritisation` prompt in the edge function to include a `recommended_action` and `estimated_roi` field per insight
- Update `UnifiedResultsView.tsx` to show the paired recommendation inline under each priority insight
- Surface exactly top 3 with "Act Now" styling; remaining insights collapsible

#### 2. Upgrade Decision Intelligence — ROI-ranked with transparent reasoning
- Update the `decision_intelligence` prompt to require `roi_estimate`, `reasoning_chain` (step-by-step logic), and `confidence_level` fields
- Update `DecisionIntelligence.tsx` UI to show a reasoning expandable section per decision, ROI badge, and confidence meter
- Add auto-run option: when navigated from autonomous pipeline, auto-trigger analysis

#### 3. Upgrade What-If Simulation — Natural Language + Causal Context
- Rewrite `ScenarioSimulation.tsx` to accept free-text "What if..." questions (textarea) alongside the existing variable+slider mode
- Add new edge function action `what_if_simulation` (Pro tier) that takes:
  - Natural language scenario description
  - Causal graph context (from prior causal_discovery results if available)
  - Historical data patterns
  - Returns: `{ scenario, estimated_impact, confidence_interval, affected_kpis: [{name, current, projected, change_pct}], payback_period, cac_impact, reasoning }`
- Add example scenario chips ("What if we increase marketing budget by 20%?", "What if we reduce prices by 10%?")
- Display results as structured impact cards with confidence bands

### Files to Modify
- `supabase/functions/data-agent/index.ts` — update `insight_prioritisation` prompt, update `decision_intelligence` prompt, add `what_if_simulation` action
- `src/components/data-agent/UnifiedResultsView.tsx` — show paired recommendations per insight, top-3 "Act Now" styling
- `src/components/data-agent/DecisionIntelligence.tsx` — add ROI badges, reasoning chain expansion, confidence meter, auto-run support
- `src/components/data-agent/founder/ScenarioSimulation.tsx` — add NL input mode, causal context, structured impact cards with confidence intervals

### No New Files Needed
All changes are upgrades to existing components and prompts.

