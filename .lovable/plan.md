

## Plan: Add Data Analyst Glossary & Workflow Guide to PDF Reports

### What We're Building
A comprehensive **"Data Analyst Reference Guide"** appendix that gets automatically included in all PDF report exports. This adds two major sections to every generated PDF:

1. **Glossary of Terms** — All 100+ data analyst terms organized by category (Data Fundamentals, Cleaning, EDA, SQL, Statistics, ML, Business KPIs)
2. **Complete 9-Stage Workflow** — The full analyst workflow (Define → Collect → Clean → Explore → Analyze → Model → Visualize → Report → Monitor) with step-by-step breakdowns

### Where It Gets Added

Three PDF export paths exist in the codebase. All three will include the reference guide:

1. **`usePdfExport.tsx`** — The shared hook used by HypothesisBuilder, ModelArena, BusinessHealth, etc.
2. **`ReportForge.tsx`** — The full multi-section report generator (analyst/scientist/founder/org modes)
3. **`VisualizationReportGenerator.tsx`** — The chart-focused report exporter

### Implementation

**File 1: `src/lib/pdfGlossaryData.ts`** (NEW)
- Export a structured constant containing all 7 glossary categories with their term/meaning pairs
- Export the 9-stage workflow data with stage names, descriptions, and step lists
- Export a chart selection guide table

**File 2: `src/lib/pdfGlossaryRenderer.ts`** (NEW)  
- A utility function `renderGlossaryAndWorkflow(pdf, yPosition, colors)` that:
  - Renders a "Data Analyst Reference Guide" header page
  - Renders each glossary category as a styled table (term | meaning)
  - Renders the 9-stage workflow as numbered sections with bullet points
  - Renders the chart selection guide as a table
  - Handles page breaks automatically
  - Returns the final y position

**File 3: `src/hooks/usePdfExport.tsx`** (EDIT)
- Import and call `renderGlossaryAndWorkflow()` before the disclaimer section in `exportToPdf()`
- Add an optional `includeGlossary?: boolean` flag to `ExportOptions` (default: true)

**File 4: `src/components/data-agent/ReportForge.tsx`** (EDIT)
- Import and call `renderGlossaryAndWorkflow()` after all generated sections and before the disclaimer in `handleExportPdf()`

**File 5: `src/components/data-agent/charts/VisualizationReportGenerator.tsx`** (EDIT)
- Import and call `renderGlossaryAndWorkflow()` before the footer in `exportToPDF()`

### Design Details
- Each glossary category gets a colored header matching the report theme
- Terms are rendered using `jspdf-autotable` for clean alignment
- Workflow stages use numbered circles with the primary color
- A "How SpaceForge Automates This" callout highlights stages 3-8
- The glossary section starts on a new page to keep it cleanly separated

