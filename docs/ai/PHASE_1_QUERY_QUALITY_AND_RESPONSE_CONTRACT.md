# SpaceForge Next — Phase 1
## AI Query Quality and Response Contract

**Date:** 20 October 2026
**Status:** Specification only. No prompts, models, APIs, or runtime behavior are changed in this phase.
**Scope:** All AI query surfaces — Chat with Data, NLP Engine, AI Scientist, SpaceAgent, Forecast Chat, Auto Insights, Decision Intelligence, Executive Brief, report synthesis.

---

## 1. Current execution paths (evidence)

Client entry points: `DataChat.tsx`, `NaturalLanguageEngine.tsx`, `AIDataScientist.tsx`, `SpaceAgentWidget.tsx`, `ForecastChatbot.tsx`, `AutoInsightGenerator.tsx`, `DecisionIntelligence.tsx`, `CEOMode.tsx`.

Orchestration layers:
- `src/lib/edgeFunctions.ts` — injects Firebase token; injects `modelMode` **only** for `data-agent`, `spacebot`, `predictive-forecast`, `ada-agent-run` (`edgeFunctions.ts:5–6,31–34`).
- `src/services/api.ts` — shared service that invokes functions **directly**, bypassing mode injection (`services/api.ts:114–115`) — *(verified inconsistency)*.
- Stats-first pattern: `statisticsEngine.ts` / `statisticalSummarizer.ts` compute summaries client-side before AI calls *(verified pattern; coverage varies by surface)*.

Backend:
- `supabase/functions/data-agent/index.ts` (~156 KB monolith) — action-based dispatcher; prompt construction per action; includes simulated ML training/clustering/tuning prompts (`:883–1006`) *(verified mock)*.
- `spacebot`, `predictive-forecast`, `ada-agent-run`, `indian-business-intel` — separate functions, verified-identity hardened (Sprint A).
- Response handling: `outputEnvelope.ts` (optional enterprise envelope), `cleanMarkdown.ts`, `streamingParser.ts`; global patch can convert non-2xx JSON into apparent success (`patchSupabaseFunctions.ts:83–105`) *(verified)*.

## 2. Root-cause analysis of poor AI answers

| # | Root cause | Category | Evidence | Contribution |
|---|---|---|---|---|
| RC-1 | Monolithic action dispatcher with per-action prompts; duplicated instructions across actions | Prompt/orchestration | `data-agent/index.ts` size and structure | High — inconsistent behavior between surfaces |
| RC-2 | Oversized context: prompts receive broad summaries + samples + instructions regardless of question scope | Prompt | Stats-first summaries plus rows sent per call | High — broad input → broad, lengthy output |
| RC-3 | No bounded plan step: the model decides what to compute and what to say in one shot | Orchestration | No plan/validate stage found in call paths | High — answers exceed the question |
| RC-4 | Simulated outputs presented as analysis (ML training, clustering, tuning) | Data integrity | `data-agent/index.ts:883–1006` | High — invented numbers |
| RC-5 | Dataset scope ambiguity: sample vs full rows, raw vs cleaned, filtered vs unfiltered not consistently declared | Data | UX-03/UX-04; sample limits (first 200 client / first 80 server rows in forecasting) | High — answers about the wrong rows |
| RC-6 | Mode selector not honored on all paths; fixed model choices server-side | Model selection | `api.ts:114–115` vs `edgeFunctions.ts:31–34` | Medium — inconsistent depth/cost |
| RC-7 | Non-2xx responses can surface as success; partial results not distinguished | Error handling | `patchSupabaseFunctions.ts:83–105` | Medium — false confidence |
| RC-8 | Verbose response-generation instructions (full narratives, multiple sections per answer) | Prompt | Narrative/briefing action prompts | Medium — length without request |
| RC-9 | Weak numerical grounding where stats-first is skipped (direct row invocation paths) | Numerical | `api.ts` direct invocation paths | Medium — unsupported conclusions |
| RC-10 | No evaluation set or regression gate for answer quality | Process | No test suite found (Phase 0.2) | Enabler of all above |

**Conclusion:** poor answers are **not** solely a prompt-writing problem. The dominant causes are orchestration (no plan/validate stages), data-scope ambiguity, and integrity gaps (simulated outputs, false-success handling). Prompt verbosity is a contributing, not primary, cause.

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
