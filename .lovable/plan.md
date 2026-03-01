

## Plan: Secure Data Upload + Deep Dashboard Intelligence System

This is a large-scope enhancement covering two pillars: (1) secure data encoding on upload, and (2) a deeply intelligent dashboard system with intent-based generation, KPI dependency graphs, predictive layers, smart layout, NL editing, version history, decision logging, and more.

### Pillar 1: Secure Data Upload Encoding

**Problem**: Data is currently stored as plain JSONB in the `datasets` table with no encoding or encryption.

**Solution**: Add client-side Base64 encoding before storing `raw_data` and `cleaned_data`, then decode on retrieval. This prevents raw data exposure in database logs/queries while keeping it usable.

**Files to modify**:
- `src/components/data-agent/DataUpload.tsx` — encode `raw_data` and `columns` before saving to DB
- `src/pages/DataAgent.tsx` — add a decode utility when loading datasets
- Create `src/lib/dataEncoding.ts` — utility functions `encodeDataset(data)` and `decodeDataset(encoded)` using Base64 + JSON serialization

### Pillar 2: Deep Dashboard Intelligence

Given the scale (25+ features requested), I'll group into implementation phases and build them as composable additions to the existing `PowerBIDashboard.tsx`.

#### Phase A: Intent-Based Dashboard Builder

**New component**: `src/components/data-agent/powerbi/IntentDashboardBuilder.tsx`
- Modal/dialog that asks "What outcome are you optimizing?" with options: Revenue Growth, Retention, Cost Reduction, Operational Efficiency, Model Performance
- Passes intent + cognitive mode to a new `intent_dashboard` edge function action
- AI returns mode-aware tile configurations (Founder → revenue/runway focus, Analyst → distributions, Scientist → model metrics)
- Replaces/extends the existing template selector

#### Phase B: KPI Dependency Graph

**New component**: `src/components/data-agent/powerbi/KPIDependencyGraph.tsx`
- Interactive tree/graph view showing how KPIs influence each other (e.g., Revenue → Conversion Rate → Traffic → Pricing)
- Click a KPI node → see contributing variables and their impact
- Uses a new `kpi_dependency` edge function action that analyzes column relationships and builds the graph
- Rendered as an interactive SVG/div-based tree with expand/collapse

#### Phase C: Widget-Level Auto Insights ("Explain This Metric")

**Enhancement to existing**: Already partially implemented via `onAIExplain` in `DraggableTile.tsx`
- Extend the AI insight format to include: trend explanation, drivers, statistical confidence, risk prediction
- Update `dashboard_explain` edge function prompt to return structured insight with those 4 sections
- Update insight display in `DraggableTile.tsx` to show sectioned insight (Trend, Drivers, Confidence, Risk)

#### Phase D: Predictive Layer

**New component**: `src/components/data-agent/powerbi/PredictiveOverlay.tsx`
- Toggle button "Show Predictions" in dashboard header
- When enabled, each KPI tile gets a 30-day forecast badge, and line/area charts get projection bands (dashed lines with confidence intervals)
- Uses existing `forecast` edge function action for each numeric column
- Overlays forecast data onto existing tile data without modifying the tile

#### Phase E: Smart Layout AI

**Enhancement to AI Generate**: Update `ai_dashboard` edge function prompt to accept cognitive mode and optimize layout:
- Founder → Top tiles: Revenue, Burn Rate, Runway (large), supporting charts below
- Analyst → Top: Data quality score, variance analysis, distribution charts
- Scientist → Top: Model accuracy, p-values, experiment results
- AI returns `priority` field per tile; frontend sorts tiles by priority

#### Phase F: Enhanced Natural Language Editing

**Enhancement to existing `AIDashboardEditor.tsx`**:
- Add suggested command chips: "Add churn by region", "Compare with last quarter", "Change to cumulative"
- Add command history (last 5 commands)
- Show a preview diff before applying (what tiles will change/be added/removed)

#### Phase G: Version History + Scenario Forking

**New component**: `src/components/data-agent/powerbi/DashboardVersionHistory.tsx`
- Store dashboard snapshots in state (array of `{timestamp, tiles, label}`)
- Auto-save on each generate/edit action
- UI: timeline sidebar showing versions, click to restore, "Fork" button creates a named branch
- Compare mode: side-by-side tile counts and KPI differences

#### Phase H: Data Sensitivity Mode

**New component**: `src/components/data-agent/powerbi/SensitivityControls.tsx`
- Toggle to blur sensitive KPI values (CSS blur filter on `.kpi-value`)
- Lock individual widgets (prevent editing/deletion)
- "Investor View" mode: read-only dashboard with blurred sensitive data and clean export

#### Phase I: Decision Log

**New component**: `src/components/data-agent/powerbi/DecisionLog.tsx`
- "Take Action" button on each tile
- Opens a form: What decision? Why? Expected outcome?
- Stores in a new `decision_log` DB table
- Later: system measures if decision worked by comparing before/after metrics

#### Phase J: Smart Alerts

**Enhancement to `RealtimeInsightsPanel.tsx`**:
- Upgrade insight format to include context-aware alerts like "Revenue dropped but traffic increased — conversion issue likely"
- Add severity levels and notification badges
- Alert counter in dashboard header

#### Phase K: Dashboard Intelligence Score

**New component**: `src/components/data-agent/powerbi/DashboardScore.tsx`
- Score dashboard on: metric coverage, redundancy, clarity, actionability (0-100)
- Uses a new `dashboard_score` edge function action
- Shows as a small badge/card in the header area

### Database Changes

New migration for:
```sql
CREATE TABLE public.decision_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  dataset_name TEXT,
  tile_id TEXT,
  tile_title TEXT,
  decision TEXT NOT NULL,
  reasoning TEXT,
  expected_outcome TEXT,
  actual_outcome TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  resolved_at TIMESTAMPTZ
);
ALTER TABLE public.decision_log ENABLE ROW LEVEL SECURITY;
-- RLS: users see own decisions
```

### Edge Function Updates

Add to `supabase/functions/data-agent/index.ts`:
- `intent_dashboard` — mode-aware, intent-driven tile generation
- `kpi_dependency` — analyze column relationships, return graph structure
- `dashboard_score` — score dashboard quality on 4 axes
- Update `dashboard_explain` — richer structured insight format
- Update `ai_dashboard` — accept `cognitiveMode` parameter for smart layout

### Files to Create (8 new)
- `src/lib/dataEncoding.ts`
- `src/components/data-agent/powerbi/IntentDashboardBuilder.tsx`
- `src/components/data-agent/powerbi/KPIDependencyGraph.tsx`
- `src/components/data-agent/powerbi/PredictiveOverlay.tsx`
- `src/components/data-agent/powerbi/DashboardVersionHistory.tsx`
- `src/components/data-agent/powerbi/SensitivityControls.tsx`
- `src/components/data-agent/powerbi/DecisionLog.tsx`
- `src/components/data-agent/powerbi/DashboardScore.tsx`

### Files to Modify (5)
- `src/components/data-agent/DataUpload.tsx` — encode data before DB save
- `src/components/data-agent/PowerBIDashboard.tsx` — integrate all new components, version history state, sensitivity mode, decision log, score badge, predictive toggle
- `src/components/data-agent/powerbi/DraggableTile.tsx` — structured AI insight display, lock indicator, blur mode, "Take Action" button
- `src/components/data-agent/powerbi/AIDashboardEditor.tsx` — command chips, history, preview diff
- `supabase/functions/data-agent/index.ts` — new action prompts

### Priority Order
1. Secure data encoding (quick win, security)
2. Intent-Based Dashboard Builder (highest UX impact)
3. Widget-level rich insights (extends existing)
4. KPI Dependency Graph (unique differentiator)
5. Predictive Layer (future-aware dashboards)
6. Smart Layout AI (mode-aware)
7. NL Editing enhancements
8. Version History + Forking
9. Decision Log + DB table
10. Sensitivity Mode
11. Smart Alerts upgrade
12. Dashboard Intelligence Score

