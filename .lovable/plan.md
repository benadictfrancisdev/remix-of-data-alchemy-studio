## Plan: Add PDF Download to All Report Types + Fix Errors

### Issues Found

1. **Badge ref warning in StakeholderReport** (line 172, 187, 207, 219, 231, 268, 282): Badge component is a plain `div` but StakeholderReport passes `className` with statusColor that includes borders — this is a non-breaking warning, not a crash. The ref warning comes from Badge being used inside layouts that try to pass refs. Fix: wrap Badge with `React.forwardRef`.
2. **Null-safety in multiple components**: Several components call `.toFixed()`, `.toUpperCase()`, or access nested properties on AI-returned data without null guards (HypothesisBuilder lines 81/85/89, ModelArena lines 96-99, ExplainabilityTrustLayer line 140). These will crash if the AI returns incomplete data.
3. **Missing PDF export**: StakeholderReport, ExecutiveNarrativeGenerator (already has it), ExplainabilityTrustLayer, InvestorReport, ResearchPaperGenerator, BusinessHealthDashboard, RiskEngine, ActionRecommendationEngine, ScenarioSimulation, HypothesisBuilder, ExperimentDesign, FeatureEngineering, ModelArena — most lack a "Download PDF" button.

### Changes

#### 1. Fix Badge ref warning

- `**src/components/ui/badge.tsx**`: Wrap Badge with `React.forwardRef` so it can accept refs from parent components.

#### 2. Add PDF export to all report-generating components

Each component that generates results will get a "Download PDF" button using the existing `usePdfExport` hook's `exportToPdf()` function. Components to update:

- **StakeholderReport.tsx** — Add Download PDF button next to "Generate New Report", export all sections (executive summary, key findings, performance, trends, risks/opportunities, action items)
- **InvestorReport.tsx** — Add Download PDF button, export title, executive summary, metrics, SWOT, growth narrative
- **ResearchPaperGenerator.tsx** — Add Download PDF, export abstract through conclusion + references
- **BusinessHealthDashboard.tsx** — Add Download PDF, export KPIs, health score, recommendations
- **RiskEngine.tsx** — Add Download PDF, export threat level + all risks with severity/mitigation
- **ActionRecommendationEngine.tsx** — Add Download PDF, export all actions with priority/impact
- **ScenarioSimulation.tsx** — Add Download PDF, export scenario results
- **ExplainabilityTrustLayer.tsx** — Add Download PDF, export trust scores, evidence, bias assessment
- **HypothesisBuilder.tsx** — Add Download PDF, export test results with p-value/effect size
- **ExperimentDesign.tsx** — Add Download PDF, export experiment plan, groups, biases
- **FeatureEngineering.tsx** — Add Download PDF, export suggested features, PCA, SHAP
- **ModelArena.tsx** — Add Download PDF, export leaderboard table

#### 3. Add null-safety guards

- **HypothesisBuilder.tsx** line 81: `results.p_value?.toFixed(4)` — already safe. Line 85: `results.effect_size?.value?.toFixed(3)` — already safe. Line 89: `results.confidence_interval` has ternary guard — already safe.
- **ModelArena.tsx** lines 96-99: Add optional chaining `m.accuracy?.toFixed`, `m.f1?.toFixed`, etc.
- **ExplainabilityTrustLayer.tsx** line 140: `result.bias_assessment.fairness_score` — add null guard for `bias_assessment`

### Files to Modify (13 files)

- `src/components/ui/badge.tsx` — forwardRef
- `src/components/data-agent/StakeholderReport.tsx` — add PDF export
- `src/components/data-agent/founder/InvestorReport.tsx` — add PDF export
- `src/components/data-agent/founder/BusinessHealthDashboard.tsx` — add PDF export
- `src/components/data-agent/founder/RiskEngine.tsx` — add PDF export
- `src/components/data-agent/founder/ActionRecommendationEngine.tsx` — add PDF export
- `src/components/data-agent/founder/ScenarioSimulation.tsx` — add PDF export
- `src/components/data-agent/scientist/ResearchPaperGenerator.tsx` — add PDF export
- `src/components/data-agent/scientist/HypothesisBuilder.tsx` — add PDF export
- `src/components/data-agent/scientist/ExperimentDesign.tsx` — add PDF export
- `src/components/data-agent/scientist/FeatureEngineering.tsx` — add PDF export
- `src/components/data-agent/scientist/ModelArena.tsx` — add PDF export + null guards
- `src/components/data-agent/autonomous/ExplainabilityTrustLayer.tsx` — add PDF export + null guards  
  
run and check that all functions are working without any error
- full application test and provide report