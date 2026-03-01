## Plan: Cognitive Lens Architecture — Analyst / Founder / Scientist Modes

### What Changes

**Remove**: BusinessContextMemory and CrossSystemAutomation components + their sidebar entries + their tabs in DataAgent.tsx. Remove the "automation" and "memory" tab panels, lazy imports, and nav items.

**Add**: A mode selector (Analyst / Founder / Scientist) that dynamically reconfigures the sidebar navigation, AI system prompts, and available features based on the selected cognitive lens.

### Architecture

```text
┌─────────────────────────────────────────────┐
│  Mode Selector (top of sidebar)             │
│  [📊 Analyst] [🚀 Founder] [🔬 Scientist]  │
└──────────────┬──────────────────────────────┘
               │
    ┌──────────┼──────────┐
    ▼          ▼          ▼
 Analyst    Founder    Scientist
 ─ Upload   ─ Upload   ─ Upload
 ─ Preview  ─ Preview  ─ Preview
 ─ Profile  ─ Biz KPIs ─ Hypothesis
 ─ Stats    ─ Risk     ─ Experiment
 ─ Charts   ─ Actions  ─ Features
 ─ NLP      ─ Simulate ─ ML Arena
 ─ Dashboard─ Investor ─ Research
 ─ Report   ─ Narrative─ Paper
```

### Implementation Steps

#### 1. Remove Memory & Automation

- Delete `src/components/data-agent/autonomous/BusinessContextMemory.tsx`
- Delete `src/components/data-agent/autonomous/CrossSystemAutomation.tsx`
- Update `autonomous/index.ts` to remove those exports
- Remove their lazy imports, nav items, tab panels, and descriptions from `DataAgent.tsx`

#### 2. Create Mode Selector Component

- New file: `src/components/data-agent/CognitiveModeSelector.tsx`
- Three-button toggle: Analyst (BarChart3 icon), Founder (Rocket icon), Scientist (FlaskConical icon)
- Stores selected mode in state, lifted to DataAgent via prop
- Each mode has a short tagline and color accent

#### 3. Create Founder Mode Components

- `src/components/data-agent/founder/BusinessHealthDashboard.tsx` — Auto-calculates CAC, LTV, churn, burn rate, runway from data. Calls edge function with `founder_health` action.
- `src/components/data-agent/founder/RiskEngine.tsx` — Highlights churn segments, revenue concentration, declining retention. Color-coded threat levels. Uses `founder_risk` action.
- `src/components/data-agent/founder/ActionRecommendationEngine.tsx` — Converts insights into strategic moves with predicted impact. Uses `founder_actions` action.
- `src/components/data-agent/founder/ScenarioSimulation.tsx` — "What if pricing +10%?" simulation UI with sliders. Uses `founder_simulate` action.
- `src/components/data-agent/founder/InvestorReport.tsx` — One-click investor deck: metrics summary, growth narrative, traction charts, SWOT. Uses `founder_investor` action.

#### 4. Create Scientist Mode Components

- `src/components/data-agent/scientist/HypothesisBuilder.tsx` — User writes hypothesis, system suggests test, runs simulation, shows p-value and CI. Uses `scientist_hypothesis` action.
- `src/components/data-agent/scientist/ExperimentDesign.tsx` — A/B test setup, sample size calculator, power analysis, bias detection. Uses `scientist_experiment` action.
- `src/components/data-agent/scientist/FeatureEngineering.tsx` — Auto feature suggestions, PCA, dimensionality reduction, SHAP explanation. Uses `scientist_features` action.
- `src/components/data-agent/scientist/ModelArena.tsx` — Train multiple models, auto leaderboard with accuracy/precision/recall/F1/ROC. Uses `scientist_arena` action.
- `src/components/data-agent/scientist/ResearchPaperGenerator.tsx` — Generates Abstract, Methodology, Results, Conclusion from analysis. Uses `scientist_paper` action.

#### 5. Enhance Analyst Mode (existing features, reorganized)

- Existing components already cover most Analyst needs: DataPreview (profiling), AnalysisPanel (stats), VisualizationDashboard (charts), NLP Engine, PowerBI Dashboard, ReportGenerator
- Add a "Data Health Score" card to the preview tab — aggregate null %, duplicates, outlier count into a single 0-100 score
- Add "Explain this chart" button integration (already exists in PowerBI tiles)
- The Analyst mode sidebar groups: Data → Profile → Statistics → Visualize → Export

#### 6. Mode-Aware Sidebar in DataAgent.tsx

- Replace static `navGroups` with a function `getNavGroups(mode)` that returns different sidebar items per mode
- All modes share Data group (Upload, Connect, Preview)
- Each mode gets its own middle sections
- Mode state stored in DataAgent, passed to sidebar and components

#### 7. Edge Function Updates

- Add new actions to `supabase/functions/data-agent/index.ts`:
  - `founder_health`, `founder_risk`, `founder_actions`, `founder_simulate`, `founder_investor`
  - `scientist_hypothesis`, `scientist_experiment`, `scientist_features`, `scientist_arena`, `scientist_paper`
- Each action gets a tailored system prompt matching the cognitive lens tone

#### 8. Mode-Specific AI Tone

- Analyst prompts: "You are a precise, neutral data analyst. Present facts with statistical backing."
- Founder prompts: "You are a strategic business advisor. Focus on actionable decisions, growth levers, and survival metrics."
- Scientist prompts: "You are a rigorous research scientist. Focus on hypothesis testing, statistical validity, and reproducibility."

### Files to Create (13 new files)

- `src/components/data-agent/CognitiveModeSelector.tsx`
- `src/components/data-agent/founder/BusinessHealthDashboard.tsx`
- `src/components/data-agent/founder/RiskEngine.tsx`
- `src/components/data-agent/founder/ActionRecommendationEngine.tsx`
- `src/components/data-agent/founder/ScenarioSimulation.tsx`
- `src/components/data-agent/founder/InvestorReport.tsx`
- `src/components/data-agent/founder/index.ts`
- `src/components/data-agent/scientist/HypothesisBuilder.tsx`
- `src/components/data-agent/scientist/ExperimentDesign.tsx`
- `src/components/data-agent/scientist/FeatureEngineering.tsx`
- `src/components/data-agent/scientist/ModelArena.tsx`
- `src/components/data-agent/scientist/ResearchPaperGenerator.tsx`
- `src/components/data-agent/scientist/index.ts`

### Files to Delete

- `src/components/data-agent/autonomous/BusinessContextMemory.tsx`
- `src/components/data-agent/autonomous/CrossSystemAutomation.tsx`

### Files to Modify

- `src/components/data-agent/autonomous/index.ts` — remove deleted exports
- `src/pages/DataAgent.tsx` — add mode state, mode selector, dynamic navGroups, new lazy imports, new tab panels, remove memory/automation
- `supabase/functions/data-agent/index.ts` — add 10 new action prompts
- `src/components/layout/ResponsiveSidebar.tsx` — add mode selector slot at top  
  
where add report generation to all the modes and there is full options in mode and name as Organization