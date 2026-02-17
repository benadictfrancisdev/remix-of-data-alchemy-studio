

# Improve Report Generation with Analysis Dashboard Data

## Problem

The Report Generator currently works in isolation -- it sends raw data to the AI and asks for a generic report. It does **not** leverage the rich analysis that the Analysis Dashboard can produce (EDA stats, correlations, anomaly detection, AI insights). This results in shallow reports with generic content.

## Solution

Pre-run the analysis dashboard functions (EDA, insights, correlations, anomalies) before generating the report, then feed all those results into the report prompt. This gives the AI much richer context to produce deeper, more specific reports with:

- Statistical breakdowns (mean, median, std dev per column)
- Correlation findings between variables
- Anomaly details with severity ratings
- Data quality scores and issues
- Pattern analysis with specific numbers
- Root cause analysis backed by correlation data

## Changes

### 1. Update ReportGenerator.tsx -- Pre-fetch analysis data

Before calling `generate-report`, the component will run 3 quick analysis calls in parallel:
- `eda` -- column profiling, numeric stats, data quality score
- `insights` -- key findings, trends, recommendations
- `correlations` -- variable relationships

These results get passed as `analysisResults` in the report generation request body, giving the AI full context.

The report generation flow becomes:

```text
User clicks "Generate Report"
       |
       v
Run EDA + Insights + Correlations in parallel (progress: 10-50%)
       |
       v
Send all results + raw data to "generate-report" action (progress: 50-90%)
       |
       v
AI produces a deeply informed report with specific stats
       |
       v
Display enriched report with new sections
```

### 2. Update the edge function prompt for "generate-report"

Expand the `generate-report` prompt to accept and use `analysisResults` context. Request additional sections in the response:
- `patternAnalysis` with trends, correlations, anomalies, segments
- `rootCauseAnalysis` linking findings to causes
- `riskAssessment` with probability and mitigation
- `opportunities` with value and effort estimates
- `keyMetrics` with trend direction and change percentages
- `situationAnalysis` paragraph
- `implementationRoadmap` with phased actions
- Richer `executiveSummary` (3-4 paragraphs instead of 1)
- More detailed `methodology` referencing specific techniques used

### 3. Add new UI sections to the report display

Add these new sections to the generated report view in ReportGenerator.tsx:

- **Key Metrics cards** -- show top metrics with trend arrows and change percentages (grid of small stat cards)
- **Pattern Analysis section** -- trends, correlations, anomalies, segments displayed as sub-cards
- **Risk Assessment table** -- risks with probability, impact, mitigation
- **Opportunities section** -- opportunities with value/effort/timeline
- **Implementation Roadmap** -- phased plan with milestones
- **Situation Analysis** -- contextual paragraph before methodology

These sections only render when the AI returns them (graceful fallback).

### 4. Enhance the PDF export

Add the new sections to the `exportToPDF` function so they appear in the downloaded PDF:
- Key Metrics table
- Pattern Analysis subsections
- Risk Assessment table
- Opportunities table
- Implementation Roadmap phases

## Technical Details

### Files to modify:

- **`src/components/data-agent/ReportGenerator.tsx`**
  - Add parallel pre-fetch of `eda`, `insights`, `correlations` before report generation
  - Add UI sections for Pattern Analysis, Risk Assessment, Opportunities, Key Metrics, Implementation Roadmap, Situation Analysis
  - Update `exportToPDF` to include new sections
  - Update progress labels to reflect the multi-step process

- **`supabase/functions/data-agent/index.ts`**
  - Expand the `generate-report` case prompt to accept `analysisResults` parameter and request all new sections
  - Update the expected JSON response structure to include `patternAnalysis`, `rootCauseAnalysis`, `riskAssessment`, `opportunities`, `keyMetrics`, `situationAnalysis`, `implementationRoadmap`
  - Switch the model from `gemini-2.5-flash` to `gemini-2.5-pro` for report generation since it now handles complex multi-section output

### Key code change -- parallel pre-fetch in ReportGenerator:

```text
// Inside generateReport():
setProgressLabel("Running analysis dashboard...");
const [edaResult, insightsResult, correlationsResult] = await Promise.allSettled([
  supabase.functions.invoke('data-agent', { body: { action: 'eda', data, columns } }),
  supabase.functions.invoke('data-agent', { body: { action: 'insights', data, columns } }),
  supabase.functions.invoke('data-agent', { body: { action: 'correlations', data, columns } }),
]);

// Then pass to generate-report:
supabase.functions.invoke('data-agent', {
  body: {
    action: 'generate-report',
    data,
    columns,
    analysisResults: { eda: edaResult, insights: insightsResult, correlations: correlationsResult },
    projectDetails,
    projectGoals,
  }
});
```

### Expected outcome:
- Reports go from ~5 sections to ~12 sections
- Every finding references specific numbers from the EDA/correlation analysis
- PDF exports include all new sections
- Generation takes slightly longer (3 parallel calls + 1 report call) but produces significantly richer content

