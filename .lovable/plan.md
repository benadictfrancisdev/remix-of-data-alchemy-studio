

# Fine-Tune AI for Data Analytics and Data Science

## Overview

Your app has a powerful AI data analytics platform, but several components are calling a non-existent Python backend API instead of your working AI edge function. This plan fixes those broken connections and upgrades the AI models for better data science results.

## Problems Found

1. **NLP Engine, AutoDashboard, ML Workbench panels** all call `aiAPI` from `src/services/api.ts`, which points to an empty `REACT_APP_BACKEND_URL` -- these calls always fail and fall back to basic local analysis
2. The `analyze` edge function exists but is not registered in `supabase/config.toml`, so it cannot be called
3. The `data-agent` edge function uses `google/gemini-2.5-flash` -- a fast but less precise model for complex data science tasks
4. Model labels in the UI say "GPT-5.2" but the actual model used is different

## Plan

### 1. Route all AI calls through the `data-agent` edge function

Replace all `aiAPI.*` calls in these components with `supabase.functions.invoke('data-agent', ...)`:

- **NaturalLanguageEngine.tsx** -- change `aiAPI.answerQuery()` to call `data-agent` with action `"nlp-query"` or `"query"`
- **AutoDashboard.tsx** -- change `aiAPI.generateInsights()` to call `data-agent` with action `"insights"`
- **VisualizationAIChat.tsx** -- change `aiAPI.answerQuery()` to call `data-agent` with action `"query"`
- **ClusteringPanel.tsx** -- change `aiAPI.explainAnalysis()` to call `data-agent` with action `"explain"`
- **AnomalyPanel.tsx** -- change `aiAPI.explainAnalysis()` to call `data-agent` with action `"explain"`
- **PredictionPanel.tsx** -- change `aiAPI.explainAnalysis()` to call `data-agent` with action `"explain"`

### 2. Upgrade AI model for complex analysis

Update the `data-agent` edge function to use smarter models based on task complexity:

- **Complex tasks** (prediction, clustering, anomaly, correlations, hyperparameter tuning): Use `google/gemini-2.5-pro` for deeper reasoning
- **Standard tasks** (insights, EDA, chat, query, reports): Keep `google/gemini-2.5-flash` for speed
- **Simple tasks** (validate, clean, NLP query): Use `google/gemini-2.5-flash` for cost efficiency

### 3. Improve system prompts for data science quality

Enhance prompts in the `data-agent` edge function:
- Add chain-of-thought reasoning instructions
- Request statistical rigor (confidence intervals, p-values where applicable)
- Require specific data references (exact numbers, column names, row counts)
- Add domain-aware analysis (detect if data is financial, healthcare, sales, etc.)

### 4. Register the `analyze` edge function in config

Add the `analyze` function to `supabase/config.toml` so it can be deployed and called.

### 5. Fix UI model labels

Update badge text in NaturalLanguageEngine and DataChat to show the correct model name instead of "GPT-5.2".

## Technical Details

### Files to modify:
- `supabase/functions/data-agent/index.ts` -- Add model selection logic and improve prompts
- `supabase/config.toml` -- Register `analyze` function
- `src/components/data-agent/NaturalLanguageEngine.tsx` -- Replace `aiAPI` with edge function calls
- `src/components/data-agent/AutoDashboard.tsx` -- Replace `aiAPI` with edge function calls
- `src/components/data-agent/charts/VisualizationAIChat.tsx` -- Replace `aiAPI` with edge function calls
- `src/components/data-agent/ml/ClusteringPanel.tsx` -- Replace `aiAPI` with edge function calls
- `src/components/data-agent/ml/AnomalyPanel.tsx` -- Replace `aiAPI` with edge function calls
- `src/components/data-agent/ml/PredictionPanel.tsx` -- Replace `aiAPI` with edge function calls

### Model selection logic (in data-agent):

```text
Action              | Model
--------------------|---------------------------
prediction          | google/gemini-2.5-pro
clustering          | google/gemini-2.5-pro
anomaly             | google/gemini-2.5-pro
hyperparameter      | google/gemini-2.5-pro
correlations        | google/gemini-2.5-pro
insights            | google/gemini-2.5-flash
eda                 | google/gemini-2.5-flash
chat / query        | google/gemini-2.5-flash
validate / clean    | google/gemini-2.5-flash
nlp-query           | google/gemini-2.5-flash
forecast            | google/gemini-2.5-pro
report              | google/gemini-2.5-flash
```

### What this achieves:
- All AI features will actually work (no more silent failures)
- Complex data science tasks get a more capable model for better accuracy
- Simple queries stay fast and cost-effective
- Consistent architecture -- everything goes through the same edge function

