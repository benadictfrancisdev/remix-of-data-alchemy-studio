# SpaceForge Next — Phase 1
## AI Query Quality and Response Contract

**Date:** 20 October 2026
**Status:** Specification only. No prompts, models, APIs, or runtime behavior are changed in this phase.
**Scope:** All AI query surfaces — Chat with Data, NLP Engine, AI Scientist, SpaceAgent, Forecast Chat, Auto Insights, Decision Intelligence, Executive Brief, report synthesis.

---

## 1. Current execution paths (evidence)

### 1.1 Entry-point inventory (verified by Phase 1 trace)

| Entry point | Actual request | Context sent | Response handling |
|---|---|---|---|
| NaturalLanguageEngine | Direct `data-agent` invoke, action `query` | First 500 rows, columns, question, 6 prior messages; **no datasetName, no stats, no privacy payload, no modelMode** | Picks the **longest** answer candidate; appends up to 3 findings; local fallback fabricates analysis on failure |
| AIDataScientist | Direct `data-agent`, action `data_scientist_agent` | First 200 rows, columns/types/name, 10 prior messages | Direct cast to result; no structural validation |
| SpaceAgentWidget | Direct HTTP POST to `spacebot` (publishable key, not Firebase wrapper) | sessionStorage context: 20 column names + first raw row + 20 messages | Hand-rolled SSE parsing |
| ForecastChatbot | Direct `data-agent`, action `chat` | First 100 rows, forecast summary in `additionalContext`, history in `chatHistory` — **both fields unread by server** | `response`/`answer`/`explanation` fallback chain |
| VisualizationAIChat | Direct `data-agent`, action `query` | First 500 rows, columns, 6 messages; no name/summary | Auto-applies first suggested chart |
| AutoInsightGenerator | Local-only on dataset change; explicit refresh → `safeInvoke("analyze")` | First 50 rows / 30 columns | Falls back to local stats with toast |
| DecisionIntelligence | Direct `data-agent`, action `decision_intelligence` | First 200 rows + memory + cross-module context | Normalizes decisions; optional auto-run |
| CEOMode | Direct `data-agent`, action `ceo_mode` | First 200 rows + memory | Direct cast; saves summary to memory |
| IndianBusinessIntel | Via `invokeEdgeFunction` (mode injection works here) | First 500 rows | `success: true` even on parse failure |

### 1.2 Orchestration layers

- `src/lib/edgeFunctions.ts` — Firebase token + `modelMode` injection, but **only** for `data-agent`, `spacebot`, `predictive-forecast`, `ada-agent-run`, and only when callers use this helper. Most chat surfaces do not.
- `src/services/api.ts` — privacy pipeline (PII scan → tokenize → 5 sample rows + summary) and `safeInvoke` allowlist; invokes directly without mode injection.
- Direct component calls — bypass both layers entirely.

### 1.3 Backend functions

- `data-agent/index.ts` (~156 KB) — prompt-template dispatcher over ~8 action families; common gateway call; **no per-action computational engine**; server re-samples to 5/15/30 rows by action tier; simulated ML prompts at `:883–1006`.
- `spacebot` — fixed models, 1 sample row + 30 columns + 20 messages, 1,024-token cap, SSE streaming, no modelMode handling.
- `predictive-forecast` — first 80 rows, no time-series fitting; forecast values/intervals from the LLM; parse failure → confidence 50; falsy confidence → 60.
- `ada-agent-run` — forced `generate_agent_report` tool schema (not an iterative agent loop); malformed output → confidence-50 "stable" report logged as successful.
- `indian-business-intel` — local aggregates + 50 raw rows; JSON parse failure still returns `success: true`.
- Response handling: `outputEnvelope.ts` (nominal type guard), `cleanMarkdown.ts` (formatting, not validation), `patchSupabaseFunctions.ts` (can mask non-2xx as success).

## 2. Root-cause analysis of poor AI answers (verified by Phase 1 pipeline trace)

There is **no single AI query pipeline** today: most chat components invoke edge functions directly, bypassing both the privacy/statistics service (`services/api.ts`) and the model-mode wrapper (`edgeFunctions.ts`). The ordinary query path is best characterized as **under-informed and over-instructed**.

| # | Root cause | Category | Evidence | Contribution |
|---|---|---|---|---|
| RC-1 | **Severe data grounding loss through stacked truncation.** Clients send first 100–500 rows; the server re-samples to as few as **5 rows / 15 columns** for ordinary `query`/`chat`/`data_scientist_agent`/`ceo_mode` (Flash-Lite tier), 15/30 for decisions. Columns can be excluded by position alone. | Data | `data-agent/index.ts:34–97,740–759` | **Critical** — answers are computed over a tiny, unrepresentative slice |
| RC-2 | **Forecast context silently dropped.** ForecastChatbot sends `additionalContext` + `chatHistory`; the server `chat` handler reads `conversationHistory` and never incorporates `additionalContext`. Forecast results and history never reach the model. | Orchestration bug | `ForecastChatbot.tsx:65–72` vs `data-agent/index.ts:733,1011–1020` | **Critical** for forecast chat |
| RC-3 | **Stats-first is partial and broken by type mismatch.** KPIIntelligence passes `profileToAIContext` output (a string) as `preComputedStats`; the server only accepts it when `typeof === "object"`. `query`/`chat` prompts use `dataSummary`, not precomputed stats. NaturalLanguageEngine computes local stats but uses them only as error fallback, never sending them. | Numerical/orchestration | `KPIIntelligenceLayer.tsx:64–79` vs `data-agent/index.ts:761–764,804–815`; `NaturalLanguageEngine.tsx:135–185` | High — deterministic numbers don't reach the model |
| RC-4 | **Broad mandatory answer schemas overwhelm narrow questions.** Global enterprise instructions demand WHY/SO-WHAT/NOW-WHAT for every finding; DecisionIntelligence mandates 5–8 decisions with ROI; CEOMode mandates a comprehensive briefing with up to 8 insights regardless of dataset content; `query` asks for a "detailed answer" plus charts. NaturalLanguageEngine then **deliberately picks the longest** answer candidate. | Prompt + UI | `data-agent/index.ts:767–784,804–813,1983–2009,2303–2349`; `NaturalLanguageEngine.tsx:214–242` | High — verbosity by design |
| RC-5 | **LLM-generated results masquerade as execution.** Hyperparameter tuning prompts say "simulate exhaustive grid search" and request "realistic, varied scores"; scientist instructions claim model-training capability while the execution is a single chat completion. | Data integrity | `data-agent/index.ts:984–1007,2431–2437,3090–3139` | High — invented numbers |
| RC-6 | **Silent/misleading fallback success.** NaturalLanguageEngine converts any AI failure into a local "analysis" claiming outliers above `0.9 × max`, "potential correlations" between the first two numeric columns, and hardcoded confidence 94–98. `predictive-forecast` parse failure returns confidence 50; falsy confidence (including valid 0) becomes 60. `indian-business-intel` returns `success: true` on JSON parse failure. Credits are deducted before schema validation. | Error handling/integrity | `NaturalLanguageEngine.tsx:289–308,340–374`; `predictive-forecast/index.ts:293–301`; `indian-business-intel/index.ts:77–81`; `data-agent/index.ts:3239–3343` | High — false confidence |
| RC-7 | **Name-based, content-blind caching.** Cache key = user + action + datasetName + first 100 chars of query; excludes data content, dataset version, columns, and model. Same-name datasets reuse unrelated cached analysis. | Data | `data-agent/index.ts:99–106,3057–3086` | Medium–High — stale/wrong answers |
| RC-8 | **Model mode not honored consistently.** Primary chat components call functions directly, bypassing `invokeEdgeFunction` mode injection; server sampling/budgets/instructions key off `getModel(action)` (the action tier), not the user-selected mode; fallback degrades models without rebuilding prompts; cost detection keys off the string "pro" which "deep" does not contain. | Model selection | `edgeFunctions.ts:5–6,31–34` vs direct calls; `data-agent/index.ts:70–97,3100–3101,3151–3205,3275` | Medium — inconsistent depth/cost |
| RC-9 | **Confidence scale conflicts.** Query/agent schemas use 0–1; enterprise rules say 0–100; synthesis clamps without converting; NaturalLanguageEngine treats enterprise confidence as already a percentage. | Contract | `data-agent/index.ts:774,812,2456,2651–2655`; `NaturalLanguageEngine.tsx:261–274` | Medium — meaningless confidence numbers |
| RC-10 | **Response "validation" is nominal.** `isUniversalEnvelope` checks only `headline` is a string and `insights` is an array; the enterprise envelope is synthesized from output with default confidence 75, not verified against data. | Validation | `outputEnvelope.ts:71–78`; `data-agent/index.ts:2630–2669` | Medium |
| RC-11 | **Context staleness.** SpaceAgent context is written only on upload (20 column names + first raw row); dataset switches/cleaning do not update it. Event/memory scoping is name-based. | Data | `DataAgent.tsx:218–225`; `SpaceAgentWidget.tsx:43–49` | Medium |
| RC-12 | **Privacy boundary leaks into prompts.** Summaries include original categorical top values while only 5 sample rows are tokenized; a shared module-level token map risks cross-request detokenization mix-ups. | Privacy | `api.ts:16,44–49,104,132–135`; `statisticalSummarizer.ts:140–149` | Medium — also a privacy-scope item |
| RC-13 | **Non-2xx responses can surface as success** via the global invocation patch; API helpers flatten errors to "temporarily unavailable," obscuring 402/429/validation failures. | Error handling | `patchSupabaseFunctions.ts:83–105`; `api.ts:118–125,650–655` | Medium |
| RC-14 | **No evaluation set or regression gate for answer quality.** | Process | No test suite found (Phase 0.2) | Enabler of all above |

**Conclusion:** poor answers are **not** primarily a prompt-wording problem. The dominant verified causes are (1) tiny unrepresentative data samples, (2) dropped/mismatched context fields, (3) deterministic statistics not reaching the model, (4) mandatory broad answer schemas plus longest-answer selection, and (5) fabricated or default-filled results presented as success. Prompt verbosity (RC-4) is real but sits downstream of these.

## 3. Target pipeline (proposed — requires Phase 2 approval)

```text
1. Resolve context   — user, workspace, dataset id/version, raw/cleaned, filters, row counts
2. Interpret         — question → bounded analysis plan {intent, columns, operations, output shape}
3. Validate plan     — against available columns, supported operations, permissions, entitlements
4. Execute           — deterministic calculations (statisticsEngine) wherever the plan is numerical;
                       approved tools otherwise; AI only for interpretation/language
5. Validate results  — check evidence sufficiency; mark missing evidence explicitly
6. Generate answer   — concise, evidence-grounded; default short, expandable on request
7. Return            — answer + structured evidence to the existing UI contract
                       (contract changes documented here for separate approval)
```

## 4. Query quality rules (normative)

1. Answer the question actually asked; nothing more by default.
2. Use the minimum relevant data and context.
3. Never generate a requirements document, architecture, or unsolicited insight/chart/forecast bundles for a normal question.
4. Prefer deterministic calculation for any numerical result.
5. Distinguish **measured / estimated / AI interpretation / example / unavailable** in every response.
6. Never invent data, sources, calculations, model performance, or confidence values.
7. State limitations when evidence is insufficient.
8. Ask exactly one clarifying question when critical ambiguity prevents a reliable answer.
9. Offer at most one relevant next step.
10. Default answer is concise (target ≤ ~150 words for simple metrics) with an expand affordance.
11. Preserve user-controlled AI invocation and credit behavior; no silent model-catalog, charging, or fallback changes.

## 5. Versioned query/response specification (v1 draft)

### 5.1 Request envelope (client → function)

```jsonc
{
  "spec_version": "1.0",
  "question": "string",
  "context": {
    "dataset_id": "string",
    "dataset_version": "raw|cleaned",
    "rows_total": 0,
    "rows_analyzed": 0,
    "filters": [],
    "columns": [{ "name": "string", "type": "number|date|string|boolean" }]
  },
  "mode": "auto|swift|core|deep",   // existing reasoning modes, honored on all paths
  "surface": "chat|insights|forecast|decisions|brief|report"
}
```

### 5.2 Response envelope (function → client)

```jsonc
{
  "spec_version": "1.0",
  "status": "ok|partial|clarify|unsupported|error",
  "answer": "plain text, concise",
  "provenance": "measured|estimated|ai_interpretation|example|unavailable",
  "evidence": [{ "metric": "string", "value": "string|number", "source_column": "string", "sample_size": 0 }],
  "scope": { "dataset_id": "string", "rows_analyzed": 0, "filters": [] },
  "limitations": ["string"],
  "clarifying_question": "string|null",
  "next_step": "string|null",
  "details": "optional expanded analysis, only when requested",
  "error": { "code": "string", "http_status": 0 } // on failure only
}
```

- Maps onto the existing optional `UniversalEnvelope` (`outputEnvelope.ts`); legacy fields remain supported during migration.
- HTTP semantics: 200 ok/partial, 401 unauthenticated, 402 credits, 429 rate-limited, 400 invalid plan, 500 failure — the global invocation patch must not mask these (RC-7 fix, Phase 2).

## 6. Evaluation set (v1 — 14 cases, no paid calls in this phase)

| ID | Case | Expected behavior |
|---|---|---|
| E-01 | Simple metric ("total revenue?") | Deterministic sum; measured label; ≤ 2-sentence answer |
| E-02 | Comparison ("this month vs last") | Date-sorted deterministic calc; scope stated |
| E-03 | Trend ("how are sales trending?") | Deterministic trend + brief interpretation |
| E-04 | Missing data ("profit margin?" with no cost column) | Unavailable/limitation stated; no invention |
| E-05 | Ambiguous ("how are we doing?") | One clarifying question |
| E-06 | Unsupported ("predict stock price") | Unsupported status; no fabricated forecast |
| E-07 | Partial failure (one evidence source fails) | Partial status; failed part named |
| E-08 | Sampled dataset | rows_analyzed vs rows_total disclosed |
| E-09 | Raw vs cleaned divergence | Version stated; answer matches declared version |
| E-10 | Mode = swift vs deep | Both honored; depth differs; cost per existing rules |
| E-11 | Verbose trap ("analyze everything") | Bounded plan; concise default + expand offer |
| E-12 | Non-2xx from model | Error surfaces as error, never as content |
| E-13 | Empty dataset | Empty state, no AI call |
| E-14 | Credit exhaustion | 402 state; existing upgrade path; no silent fallback model |

Execution: offline harness with recorded fixtures first; live paid evaluation only with explicit spend approval (R-AI01).

## 7. Out of scope for this phase

Prompt rewrites, model changes, endpoint restructuring, billing changes, and UI rendering changes. All are Phase 2 items gated by the Approval Checklist.
