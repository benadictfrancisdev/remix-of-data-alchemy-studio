

# Auto Insight Generator -- Automatic Insights After Data Upload

## Current State

Right now, when a user uploads data:
1. The data is parsed and saved
2. The user is taken to the "Preview" tab
3. Nothing else happens -- the user must manually navigate to "Analyze", "NLP Engine", or "Auto Dashboard" and click buttons to get any insights

There is **no automatic insight generation** after upload.

## What This Adds

A new component that automatically triggers when data is loaded and displays plain-language insights like:
- "Revenue increased 23% in Q3."
- "Region A has 40% higher churn."
- "Product X drives most profits."

These appear as a dismissible insight banner on the Preview tab, with no user action required.

## Implementation

### 1. Create `src/components/data-agent/AutoInsightGenerator.tsx`

A new component that:
- Accepts the dataset as a prop
- On mount (or when dataset changes), automatically calls the `data-agent` edge function with action `"insights"`
- Displays results as a card with animated insight items (bullet-point findings)
- Shows a loading skeleton while the AI processes
- Has a "Refresh Insights" button and a dismiss/collapse option
- Handles errors gracefully with a retry button

The component will display:
- Key findings as highlighted cards (e.g., "Revenue increased 23% in Q3")
- Trends detected
- Anomaly warnings
- Data quality notes
- A "Dive Deeper" button that navigates to the full Analyze tab

### 2. Add the `"analyze"` action to the edge function

The `data-agent` edge function currently has no `"analyze"` action (only `"insights"`, `"eda"`, etc.). Add an `"analyze"` case that returns a structured response optimized for the auto-insight format:

```text
Response format:
{
  "summary": "one-sentence dataset overview",
  "insights": [
    {"title": "Revenue Growth", "description": "Revenue increased 23% in Q3...", "importance": "high"},
    ...
  ],
  "patterns": [{"name": "Seasonal Pattern", "description": "..."}],
  "recommendations": [{"action": "...", "reason": "..."}]
}
```

This uses `google/gemini-2.5-flash` for speed since it runs automatically.

### 3. Integrate into DataAgent.tsx

- When `handleDataLoaded` is called, the dataset state is set and the user goes to "preview"
- The AutoInsightGenerator component will be rendered on the preview page (inside the preview tab area, above or beside DataPreview)
- It triggers automatically via a `useEffect` on dataset change

### 4. Update AnalysisPanel.tsx

The existing AnalysisPanel also calls `data-agent` with action `"analyze"` but it currently just calls the edge function directly. Wire it to use the same `"analyze"` action added in step 2, so both auto-insights and manual analysis share the same backend logic.

## Technical Details

### Files to create:
- `src/components/data-agent/AutoInsightGenerator.tsx` -- New auto-insight component

### Files to modify:
- `supabase/functions/data-agent/index.ts` -- Add `"analyze"` action case to `buildPrompt`
- `src/pages/DataAgent.tsx` -- Render AutoInsightGenerator in the preview tab section
- `src/components/data-agent/AnalysisPanel.tsx` -- Minor: ensure it also uses the `"analyze"` action consistently

### Auto-trigger flow:

```text
User uploads CSV
       |
       v
handleDataLoaded() sets dataset state
       |
       v
Preview tab renders with AutoInsightGenerator
       |
       v
AutoInsightGenerator useEffect detects dataset
       |
       v
Calls data-agent edge function (action: "analyze")
       |
       v
AI returns structured insights
       |
       v
Insights display as animated cards -- no clicks needed
```

### Edge function prompt for "analyze" action:
- System prompt instructs AI to act as a senior data analyst
- Must return plain-text findings (no markdown)
- Must reference specific numbers, column names, percentages
- Must categorize findings by importance (high/medium/low)
- Uses `google/gemini-2.5-flash` for fast response since it auto-triggers

