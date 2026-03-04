

## Plan: Remove ASTERU, Add Report Forge, SQL Injector, and Fix Light Mode

This is a large multi-feature request. I'll break it into phases for clarity.

---

### Phase 1: Remove ASTERU Integration from `index.html`

**File: `index.html`** — Strip back to a clean HTML shell:
- Remove `#sf-cursor`, `#sf-cursor-ring` divs and cursor JS
- Remove `<canvas id="sf-bg-canvas">` and starfield JS
- Remove `<canvas id="sf-globe-canvas">` and globe JS
- Remove `#sf-grain`, `#sf-vignette` divs
- Remove the entire `<style>` block with ASTERU CSS (cursor, canvas, `.sf-*` classes)
- Remove `cursor: none` and `background: #010208` from `<body>`
- Keep: fonts link, favicons, meta tags, `#root`, `<script type="module" src="/src/main.tsx">`
- Result: plain HTML shell, React app renders normally

**File: `src/pages/DataAgent.tsx`** — Remove the opaque `style={{ background: 'var(--void, #010208)' }}` override. Use standard `bg-background` again since the canvases are gone.

**File: `src/index.css`** — Keep ASTERU color tokens (they're still used by components) but remove `.btn-shimmer` pseudo-element if it references ASTERU canvas. Keep the design tokens for dark/light mode.

---

### Phase 2: Report Forge (Right Panel)

**New file: `src/components/data-agent/ReportForge.tsx`**

A collapsible right panel that adapts to the active Cognitive Lens mode. Shows a structured PDF section order for each report type.

Structure per mode:
- **Analyst**: Data Analysis Report → Executive Summary → Data Dictionary → Descriptive Stats → Distribution → Correlation → Outlier Analysis → Trend & Forecast → Key Findings → Risk Assessment → Recommendations → Appendix
- **Founder**: Founder Intelligence Report → Executive Summary → Business KPIs → Revenue Analysis → Risk Assessment → Competitive Landscape → Scenario Simulation → Investor Metrics → Action Plan → Appendix
- **Scientist**: Research Report → Abstract → Literature Context → Hypothesis → Methodology → Experiment Design → Feature Engineering → Results → Statistical Tests → Causal Inference → Discussion → Conclusion → Appendix

Each section is a clickable row showing: section number, title, status (pending/generated/skipped), and a brief description. Clicking "Generate Full Report" triggers AI generation following this exact order, producing a visual + narrative PDF.

**Integration in `src/pages/DataAgent.tsx`**: Add a toggleable right panel (slide-in from right, ~320px wide) that renders `<ReportForge>` when dataset is loaded. A floating button triggers it.

---

### Phase 3: SQL Injector

**New file: `src/components/data-agent/SQLInjector.tsx`**

A panel that:
1. Reads the uploaded dataset's columns and data types
2. Uses AI (Gemini via Lovable AI gateway) to generate SQL CREATE TABLE + INSERT statements for the dataset
3. Generates common analytical SQL queries (GROUP BY, aggregations, JOINs, window functions) based on detected patterns
4. Includes a "Run Query" simulator that executes SQL-like logic client-side against the dataset
5. Shows query results in a table
6. Error handling: validates SQL syntax, highlights errors, suggests fixes

**Add to sidebar nav** in all modes under a new "Tools" group with a `Database` icon labeled "SQL Forge".

---

### Phase 4: Time Series + Predictive Modeling Improvements

**File: `src/components/data-agent/PredictiveAnalytics.tsx`** — Enhance to:
- Auto-detect date/time columns in the dataset
- Generate time-series decomposition (trend, seasonality, residual) via AI
- Show forecast charts with confidence intervals
- Add ARIMA/exponential smoothing model selection
- Visual narrative: each forecast section includes a plain-English explanation

---

### Phase 5: Light Mode Fixes

**File: `src/index.css`**:
- Increase `--muted-foreground` contrast in light mode (currently `220 15% 45%` → `220 15% 38%`)
- Ensure `--foreground` is dark enough for readability
- Add `cursor: auto` to body in light mode (no custom cursor)

**File: `src/pages/DataAgent.tsx`**: Use `bg-background` which resolves correctly per theme instead of hardcoded void color.

**File: `src/components/data-agent/CognitiveModeSelector.tsx`**: Ensure button text uses theme-aware colors, not hardcoded dark-mode colors.

**File: `src/components/layout/ResponsiveSidebar.tsx`**: Ensure sidebar background uses theme tokens, not glass effects that wash out in light mode.

---

### Phase 6: Cognitive Lens Position (Already Done — Verify)

The cognitive lens is already horizontal above upload. No changes needed.

---

### Files Summary

| File | Action |
|---|---|
| `index.html` | Strip all ASTERU canvases, cursor, grain, vignette, and JS |
| `src/index.css` | Fix light mode contrast, keep design tokens |
| `src/pages/DataAgent.tsx` | Remove void bg, add Report Forge panel + SQL Forge tab |
| `src/components/data-agent/ReportForge.tsx` | **Create** — Right panel with mode-adaptive report structure |
| `src/components/data-agent/SQLInjector.tsx` | **Create** — SQL code generator from dataset |
| `src/components/data-agent/CognitiveModeSelector.tsx` | Light mode text fixes |
| `src/components/layout/ResponsiveSidebar.tsx` | Light mode visibility fixes |
| `src/components/data-agent/PredictiveAnalytics.tsx` | Time series enhancements |

