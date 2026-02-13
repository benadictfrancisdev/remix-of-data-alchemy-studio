
# Fix All Missing Edge Function Actions and End-to-End Testing

## Problem

The `data-agent` edge function only handles 11 actions, but the frontend calls 6 additional actions that return `400: Unknown action`. This causes errors across multiple features: Visualize (AI Report tab), Report Generator, Data Chat, Data Preview (validate/clean), and Data Profiling.

### Missing Actions in Edge Function

| Action Called | Component | Purpose |
|---|---|---|
| `chat` | DataChat.tsx, useCollaboration.tsx | Conversational Q&A about data |
| `validate` | DataPreview.tsx | Data quality validation |
| `clean` | DataPreview.tsx | Data cleaning suggestions |
| `generate-report` | ReportGenerator.tsx | Full business report generation |
| `generate-visualization-report` | VisualizationReportGenerator.tsx | AI visualization report |
| `nlp-query` | DataProfilingPanel.tsx | Natural language data queries |

## Plan

### Step 1: Add all missing actions to the edge function

Update `supabase/functions/data-agent/index.ts` to add 6 new cases in the `buildPrompt` switch:

- **`chat`**: System prompt as a conversational data analyst. Takes `question`, `conversationHistory`, returns `{ response: string, suggestedVisualization?: {...} }`.
- **`validate`**: System prompt to validate data quality. Returns `{ isValid: boolean, validationReport: { errors: [], warnings: [], suggestions: [] }, columnStats: {...} }`.
- **`clean`**: System prompt to suggest and apply cleaning. Returns `{ cleanedData: [...], changes: [...], summary: string }`.
- **`generate-report`**: Comprehensive business report prompt. Returns structured report with `title`, `executiveSummary`, `introduction`, `objectives`, `findings`, `recommendations`, `conclusion`, etc.
- **`generate-visualization-report`**: Visualization-focused report prompt. Returns `{ summary, insights: [...], recommendations: [...] }`.
- **`nlp-query`**: Natural language to data query. Returns analysis results.

### Step 2: Deploy and verify

Deploy the updated edge function. All tabs in the Data Agent should now work without 400 errors.

## Technical Details

### File Changes

**`supabase/functions/data-agent/index.ts`** -- Add 6 new cases to the `buildPrompt` function, each with appropriate system prompts and structured JSON output schemas matching what the frontend components expect.

### No other file changes needed

The frontend components already handle responses correctly -- they just need the edge function to respond instead of returning 400.
