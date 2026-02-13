

# ML Workbench -- Real Machine Learning Engineer Experience

## Overview

Transform the ML Workbench from its current state into a professional-grade ML Engineering tool. The current panels (Prediction, Clustering, Anomaly, Compare) already call the backend edge function, but the workflow needs to feel like a real ML Engineer's process: data preparation, feature engineering, model training with proper metrics, hyperparameter tuning, and actionable model evaluation.

## Current State

- **PredictionPanel**: Calls `mlAPI.trainPredictionModel` which maps to the `eda` action (not even a dedicated prediction action). Labels reference "scikit-learn" but the backend is an LLM generating approximate results.
- **ClusteringPanel**: Calls `mlAPI.performClustering` which maps to the `clustering` action. Works but cluster naming/recommendations need improvement.
- **AnomalyPanel**: Calls `mlAPI.detectAnomalies` which maps to the `anomaly` action. Functional but lacks depth.
- **ModelComparison**: Displays trained models but uses random values for Speed/Stability in radar chart.
- **Edge Function**: Has `clustering`, `anomaly`, and `forecast` actions but no dedicated `prediction` action -- prediction currently falls through to `eda`.

## Plan

### Step 1: Add a dedicated `prediction` action to the edge function

Update `supabase/functions/data-agent/index.ts` to add a new `prediction` case that instructs the AI to act as an ML Engineer:
- Analyze the target column and features
- Determine classification vs regression automatically
- Return structured metrics (accuracy, precision, recall, F1 for classification; R2, RMSE, MAE for regression)
- Return feature importance rankings
- Return sample predictions (actual vs predicted)
- Return a detailed model selection rationale

### Step 2: Update `src/services/api.ts` -- fix action mappings

- Change `mlAPI.trainPredictionModel` to call action `"prediction"` instead of `"eda"`
- Ensure all ML API methods pass the correct parameters

### Step 3: Rebuild PredictionPanel with ML Engineer workflow

Enhance `src/components/data-agent/ml/PredictionPanel.tsx`:
- **Data Preparation Stage**: Show missing value stats, feature selection with checkboxes, train/test split ratio selector (70/30, 80/20, 90/10)
- **Feature Engineering**: Auto-detect and display recommended transformations (scaling, encoding)
- **Model Selection**: Let user pick algorithm (Random Forest, Gradient Boosting, Linear/Logistic, SVM) or use "Auto" mode
- **Training Pipeline**: Multi-step progress (Preprocessing -> Feature Engineering -> Training -> Cross-Validation -> Evaluation)
- **Results Dashboard**: Confusion matrix visualization for classification, residual plot description for regression, detailed metrics grid, feature importance chart with SHAP-style explanations
- **AI Interpretation**: Use the `explain` action to generate business-readable model interpretation

### Step 4: Enhance ClusteringPanel

Update `src/components/data-agent/ml/ClusteringPanel.tsx`:
- Add feature selection checkboxes instead of auto-picking first 10 numeric columns
- Add elbow curve visualization data from AI response
- Show cluster profiles with radar charts per cluster
- Add "Optimal K" recommendation from the AI with reasoning
- Better cluster naming using AI-generated business labels

### Step 5: Enhance AnomalyPanel

Update `src/components/data-agent/ml/AnomalyPanel.tsx`:
- Add method selection (Isolation Forest, Z-Score, IQR, LOF)
- Add anomaly distribution visualization (histogram of anomaly scores)
- Add "Root Cause Analysis" section powered by AI explaining why each anomaly group is flagged
- Add export anomalies to CSV functionality

### Step 6: Fix ModelComparison with real metrics

Update `src/components/data-agent/ml/ModelComparison.tsx`:
- Remove random Speed/Stability values from radar chart
- Use actual metrics from trained models for comparison
- Add "Best Model" recommendation badge
- Add model interpretation summaries side by side

### Step 7: Update edge function prompts for better ML output

Refine the system prompts in the edge function for:
- `prediction`: More structured output with confusion matrix data, learning curve indicators
- `clustering`: Include optimal K reasoning, cluster profiles
- `anomaly`: Include root cause groupings, severity distribution

## Technical Details

### Edge Function Changes (`supabase/functions/data-agent/index.ts`)
- Add `prediction` case with structured JSON output schema for classification/regression metrics
- Enhance `clustering` prompt to include cluster profiling and optimal K analysis
- Enhance `anomaly` prompt to include root cause grouping

### Frontend Changes
- `src/services/api.ts`: Fix `trainPredictionModel` to use action `"prediction"` 
- `src/components/data-agent/ml/PredictionPanel.tsx`: Full rebuild with ML pipeline stages, algorithm selection, train/test split, confusion matrix, feature importance
- `src/components/data-agent/ml/ClusteringPanel.tsx`: Add feature selection, elbow curve, cluster radar profiles
- `src/components/data-agent/ml/AnomalyPanel.tsx`: Add method selection, score distribution, root cause analysis
- `src/components/data-agent/ml/ModelComparison.tsx`: Remove fake data, use real metrics, add best model badge

### No database or migration changes required.

