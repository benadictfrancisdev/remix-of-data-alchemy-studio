## Plan: Fix Sidebar Navigation, Dashboard Layout, PDF Alignment, KPI Fullscreen & Enhanced Templates

### Issues Identified

1. **Sidebar tab resets on click** — The main content margin class `md:ml-56` uses wrong breakpoint logic. When collapsed is true, it only applies `lg:ml-16` but doesn't remove `md:ml-56`, causing layout shifts that may trigger re-renders. More critically, the `handleModeChange` resets `activeTab` to "upload" when switching modes even when the tab exists in the new mode.
2. **Dashboard toolbar overflow** — The PowerBI Dashboard header has ~15+ buttons in a single horizontal `overflow-x-auto` row (lines 1404-1471). On smaller screens many buttons are hidden. Need to wrap into two rows.
3. **PDF header text overflow** — In `usePdfExport.tsx`, the title is rendered with `pdf.text(options.title, margin, 25)` at font size 22 without `splitTextToSize()`, causing long titles to overflow the header bar.
4. **Biz KPIs small screen** — BusinessHealthDashboard renders in a constrained container. Need to make it use full available width with wider grid and larger KPI cards.
5. **More PDF templates** — Currently 8 templates. Will add 4 more: "Financial Navy", "Healthcare", "Startup Pitch", "Data Science".
6. **Enhanced PDF content** — The `exportToPdf` function needs richer formatting: section dividers, summary statistics box, methodology notes, and professional data analyst/scientist framing.

### Changes

#### 1. Fix sidebar tab persistence (`src/pages/DataAgent.tsx`)

- Fix the main content margin: use `md:ml-56` only when NOT collapsed, and `md:ml-16` when collapsed (currently uses `lg` breakpoint for collapsed)
- The sidebar toggle / tab click issue: tabs use `hidden`/`block` pattern which is correct, but verify no re-mount is happening due to margin class changes

#### 2. Dashboard toolbar two-row layout (`src/components/data-agent/PowerBIDashboard.tsx`)

- Split the toolbar into two rows: Row 1 = primary actions (Edit, Insights, AI Generate, Quick, Templates), Row 2 = secondary actions (Intent Build, KPI Graph, Predictive, History, Sensitivity, Decision Log, Score, Profiling, Edit Data, Export, View toggle)
- Use `flex-wrap` with gap so it naturally flows into 2 lines

#### 3. Fix PDF header text overflow (`src/hooks/usePdfExport.tsx`)

- Use `pdf.splitTextToSize(options.title, pageWidth - margin * 2)` for the title in the header
- Adjust header height dynamically based on title line count
- Apply same fix to subtitle

#### 4. Biz KPIs full width (`src/components/data-agent/founder/BusinessHealthDashboard.tsx`)

- Change KPI grid from `lg:grid-cols-3` to `lg:grid-cols-4 xl:grid-cols-5`
- Make health score card use full width with larger text
- Add a progress bar visualization for the health score

#### 5. Add 4 more PDF templates (`src/components/data-agent/PDFTemplateSelector.tsx`)

- "Financial Navy" — dark navy with gold accents for finance
- "Healthcare Blue" — soft blue/white for medical/health reports
- "Startup Pitch" — bold gradient for pitch decks
- "Data Science" — dark theme with neon accents for technical reports

#### 6. Enhanced PDF content structure (`src/hooks/usePdfExport.tsx`)

- Add horizontal divider lines between sections
- Add a "Methodology" section with data analyst framing (sample size, data quality, analysis approach)
- Add page-level section headers with colored sidebar stripe
- Add executive summary box at the top with key metrics highlighted
- Use professional report language templates (Data Analyst / Data Scientist style)

### Files to Modify (5 files)

- `src/pages/DataAgent.tsx` — fix sidebar margin classes
- `src/components/data-agent/PowerBIDashboard.tsx` — two-row toolbar layout
- `src/hooks/usePdfExport.tsx` — fix header overflow, enhance content formatting
- `src/components/data-agent/founder/BusinessHealthDashboard.tsx` — full-width KPIs
- `src/components/data-agent/PDFTemplateSelector.tsx` — add 4 new templates  
  
where in the report generation add more impressive dashboard content and deep explanation 