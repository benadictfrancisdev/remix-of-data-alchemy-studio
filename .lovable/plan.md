

# Restructure Report Generator to Follow Professional Data Science Report Standards

## Overview

Transform the report generator from a business-summary format into a full-fledged data science and data analyst report structure. This involves adding missing analytical sections that real DS/DA reports contain, pre-fetching additional analysis functions (anomaly detection, forecasting), and restructuring the report layout to follow industry-standard reporting frameworks.

## What a Professional DS/DA Report Should Include (vs. What We Have Now)

| Section | Currently Present | Adding |
|---|---|---|
| Title Page & Metadata | Yes | Enhanced with confidence score, data quality grade |
| Executive Summary | Yes | Keep as-is |
| Table of Contents | No | Add as a clickable navigation sidebar |
| Data Dictionary | No | New -- column-by-column descriptions with types, stats |
| Descriptive Statistics | No | New -- full stat tables (mean, median, std, quartiles, skewness) |
| Data Quality Assessment | Partial (in EDA) | New dedicated section with quality score, missing values heatmap, duplicate analysis |
| Distribution Analysis | No | New -- skewness, kurtosis, normality assessment per numeric column |
| Correlation Analysis | Partial (in Pattern Analysis) | Expanded into its own section with correlation matrix summary |
| Outlier / Anomaly Analysis | Partial | New dedicated section using the `anomaly` action |
| Trend & Forecast Analysis | No | New section using the `forecast` action |
| Segmentation Analysis | Partial (in patterns) | Keep |
| Hypothesis & Key Findings | Yes | Enhanced with statistical backing |
| Root Cause Analysis | Yes | Keep |
| Risk Assessment | Yes | Keep |
| Recommendations | Yes | Enhanced with priority matrix |
| Implementation Roadmap | Yes | Keep |
| Limitations & Assumptions | No | New section |
| Appendix (Raw Stats) | No | New collapsible section |

## Changes

### 1. Expand Pre-Fetch to Include Anomaly Detection and Forecasting

Currently we pre-fetch 3 actions (eda, insights, correlations). Add 2 more in parallel:
- `anomaly` -- provides outlier detection results, severity breakdown, root cause groups
- `forecast` -- provides trend direction, seasonality detection, forecasted values

This gives the AI 5 sources of deep context instead of 3.

### 2. Update the Edge Function Prompt (generate-report)

Expand the JSON schema to request these new sections:
- `dataDictionary`: array of column definitions with type, description, sample values, stats summary
- `descriptiveStatistics`: structured table of all numeric column stats (sourced from EDA)
- `dataQualityAssessment`: quality score, completeness %, missing value summary, duplicate analysis, data type consistency
- `distributionAnalysis`: per-column normality assessment, skewness interpretation, outlier counts
- `correlationMatrix`: dedicated section with top correlations, interpretation, and confounding variable notes
- `outlierAnalysis`: dedicated section sourced from anomaly detection results with severity breakdown
- `trendAnalysis`: trend direction, forecast summary, seasonality findings
- `limitationsAndAssumptions`: data limitations, statistical assumptions, confidence caveats
- `appendix`: raw statistical tables, methodology notes

Also instruct the AI to write longer, more detailed paragraphs (targeting 2000-3000 words total) with specific numbers from the pre-computed analysis.

### 3. Update the ReportGenerator UI

Add new card sections in the report display:
- **Data Dictionary** -- a table showing each column with its type, description, unique count, missing %, and sample values
- **Descriptive Statistics** -- a formatted table of numeric stats (mean, median, std, min, max, Q1, Q3, skewness)
- **Data Quality Assessment** -- quality score badge, completeness bar, missing value breakdown, duplicate count
- **Distribution Analysis** -- per-column cards showing skewness, normality, and outlier counts
- **Correlation Matrix Summary** -- top correlations as cards with strength indicators
- **Outlier Analysis** -- severity breakdown badges, root cause groups, affected columns
- **Trend & Forecast** -- trend direction with arrow indicators, forecast values, seasonality badge
- **Limitations & Assumptions** -- bullet list section
- **Appendix** -- collapsible section with raw stats

Add a "Table of Contents" at the top of the report that lets users click to scroll to any section.

### 4. Update the PDF Export

Add all new sections to the `exportToPDF` function:
- Data Dictionary table
- Descriptive Statistics table (autoTable)
- Data Quality Assessment summary
- Distribution Analysis notes
- Correlation Matrix table
- Outlier Analysis table
- Trend & Forecast summary
- Limitations & Assumptions list
- Appendix pages

### 5. Update the GeneratedReport Interface

Add TypeScript interfaces for all new sections to maintain type safety.

## Technical Details

### Files to modify:

- **`src/components/data-agent/ReportGenerator.tsx`**
  - Extend `GeneratedReport` interface with new section types
  - Add 2 more parallel pre-fetch calls (`anomaly`, `forecast`) alongside existing 3
  - Add ~9 new UI card sections with graceful fallback (only render when AI returns data)
  - Add a sticky "Table of Contents" sidebar with scroll-to links
  - Update `exportToPDF` with new autoTable sections for all added content
  - Update progress labels for the 5-step pre-fetch

- **`supabase/functions/data-agent/index.ts`**
  - Expand the `generate-report` prompt to include anomaly and forecast context
  - Add new JSON fields to the schema: `dataDictionary`, `descriptiveStatistics`, `dataQualityAssessment`, `distributionAnalysis`, `correlationMatrix`, `outlierAnalysis`, `trendAnalysis`, `limitationsAndAssumptions`, `appendix`
  - Instruct the model to produce longer, more analytically rigorous content with specific statistical references

### Pre-fetch flow (updated):

```text
User clicks "Generate Report"
       |
       v
Run 5 analysis calls in parallel:
  - EDA (column profiling, stats, quality score)
  - Insights (findings, trends, recommendations)
  - Correlations (variable relationships)
  - Anomaly Detection (outliers, severity, root causes)   <-- NEW
  - Forecast (trend direction, seasonality)               <-- NEW
       |
       v
Pass all 5 results to generate-report action
       |
       v
AI produces a 15+ section professional report
       |
       v
Display with Table of Contents navigation
```

### Expected outcome:
- Report grows from ~12 sections to ~20 sections following DS/DA industry standards
- Every statistical claim is backed by pre-computed EDA numbers
- Outlier and forecast analysis are no longer missing from reports
- Data Dictionary gives readers column-level understanding
- Limitations section adds credibility and scientific rigor
- PDF export covers all sections for a complete downloadable document

