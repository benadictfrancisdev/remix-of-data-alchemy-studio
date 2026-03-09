

## Plan: Master Dashboard System + Auto-Report Engine

### Problem Assessment
The current system has charts scattered across 3 separate views (VisualizationDashboard, PowerBIDashboard, AutoDashboard) with inconsistent styling. The report generation is fragmented — ReportForge handles per-mode PDF, StakeholderReport is standalone, and VisualizationReportGenerator does basic chart reports. There is no unified "run all analyses → produce one designed report" flow.

### What to Build

Two major deliverables:
1. **Master Dashboard** — a single unified, visually polished dashboard view that aggregates all autonomous pipeline results into an editable, professional layout
2. **Auto-Report Engine** — one-click generation of a complete designed report from all analyses (Executive Summary → KPI Dashboard → Anomalies → Root Cause → Forecast → Recommendations) with PDF/HTML export

---

### Part 1: Master Dashboard (`MasterDashboard.tsx`)

**New component** that replaces the fragmented chart views with a single cohesive dashboard experience.

**Features:**
- Takes autonomous pipeline results (`PipelineResults`) + raw dataset as input
- Auto-generates a structured layout: KPI row → Charts grid → Anomaly alerts → Trend sparklines → Recommendation cards
- Every chart tile is **editable**: click to change chart type, axes, colors, title via inline editor (reuses existing `TileEditor`)
- **Drag-and-drop reorder** via existing dnd-kit setup
- Professional Power BI aesthetic with glassmorphism cards, smooth gradients, and theme-aware colors
- Chart rendering upgraded: gradient fills, rounded bar corners, animated transitions, custom tooltips with contextual data, proper axis formatting (currency/percentage/number detection)
- Background: subtle grid pattern with glow accents (theme-aware)
- Fullscreen mode per tile
- Export entire dashboard as PDF

**Chart visual upgrades** (applied to all chart components):
- `DataBarChart`: Add gradient fills, rounded corners (`radius={[4,4,0,0]}`), hover animations, better axis tick formatting
- `DataLineChart`: Add smooth curves (`type="monotone"`), gradient area fill beneath lines, dot animations
- `DataPieChart`: Add inner radius for donut style, label lines, percentage labels
- `DataAreaChart`: Add gradient fill with opacity, stacked option
- All charts: Consistent custom tooltip styling, responsive font sizes, proper number formatting

### Part 2: Auto-Report Engine (`AutoReportEngine.tsx`)

**New component** that generates a complete structured report from all analysis results automatically.

**Sections generated (in order):**
1. Executive Summary — AI-generated from pipeline narrative
2. KPI Dashboard — Top metrics with trend badges
3. Anomaly Report — Detected anomalies with severity and context
4. Root Cause Analysis — Waterfall contribution breakdowns
5. Forecast — Trend projections with confidence bands
6. Recommendations — Ranked actions with ROI estimates

**Export options:**
- **PDF**: Professional multi-page document via jsPDF (extends existing `usePdfExport`)
- **HTML Dashboard**: Generates a self-contained HTML file with inline CSS + chart data as JSON (downloadable)
- **White-labeling**: Organisation/Team plan users can set custom logo, company name, and brand colors that appear on all reports

**Edge function:** New `auto_report_narrative` action that takes all pipeline results and generates section-by-section narratives in one call.

### Part 3: Wire into DataAgent

- Add "Master Dashboard" to VISUALIZE group: `{ value: "master_dashboard", label: "Master Dashboard", icon: LayoutDashboard, requiresData: true }`
- Add "Auto Report" to EXPORT group: `{ value: "auto_report", label: "Auto Report", icon: FileText, requiresData: true }`
- Pass `pipelineResults` to both components

---

### Files to Create
- `src/components/data-agent/MasterDashboard.tsx` — unified editable dashboard
- `src/components/data-agent/AutoReportEngine.tsx` — structured auto-report with export

### Files to Modify
- `src/components/data-agent/charts/DataBarChart.tsx` — gradient fills, rounded corners, better formatting
- `src/components/data-agent/charts/DataLineChart.tsx` — smooth curves, gradient area fill
- `src/components/data-agent/charts/DataPieChart.tsx` — donut style, percentage labels
- `src/components/data-agent/charts/DataAreaChart.tsx` — gradient fills, stacked support
- `src/components/data-agent/charts/DataScatterChart.tsx` — better tooltips, trend line
- `supabase/functions/data-agent/index.ts` — add `auto_report_narrative` action
- `src/pages/DataAgent.tsx` — add nav items, lazy imports, render blocks

### Credit Cost
- Auto Report narrative: 5 credits (Pro tier, single call generates all 6 section narratives)
- Master Dashboard: 0 credits (client-side rendering from existing pipeline data)

