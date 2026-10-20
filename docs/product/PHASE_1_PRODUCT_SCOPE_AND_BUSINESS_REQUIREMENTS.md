# SpaceForge Next — Phase 1
## Product Scope and Business Requirements

**Date:** 20 October 2026
**Status:** Specification only. No application changes implemented.
**Evidence base:** [Phase 0.1 consolidated audit](../ui-ux/SPACEFORGE_PHASE_0_1_CONSOLIDATED_AUDIT.md), [Phase 0.2 capability ledger](../ui-ux/PHASE_0_2_CAPABILITY_EVIDENCE_LEDGER.md), [Phase 0.2 journeys/regression matrix](../ui-ux/PHASE_0_2_USER_JOURNEYS_AND_REGRESSION_MATRIX.md), current repository source.

> **Reading guide.** Statements marked *(verified)* are source- or browser-evidenced in the cited audits. Statements marked *(assumption)* are unverified product judgments that require owner confirmation. Nothing in this document authorizes implementation.

---

## 1. Product definition

SpaceForge is a **data analytics platform for business users**: bring in a spreadsheet or connected data source, understand it, analyze it, inspect evidence-backed findings, and save or share the results.

It is **not** (for this release scope): an enterprise event-operations platform, an ML training platform, a scheduled-report delivery service, or a multi-agent autonomous analysis system. Those exist in the repository in partial, placeholder, or simulated form and are dispositioned in the [Feature Disposition Matrix](PHASE_1_FEATURE_DISPOSITION_MATRIX.md).

### 1.1 Target user problems

| # | Problem | Evidence |
|---|---|---|
| P1 | A business user has a spreadsheet and cannot quickly answer "what is happening in my business?" without a data analyst. | Product positioning *(verified in marketing copy)*; no customer research exists *(assumption: this is the primary job)*. |
| P2 | Existing BI tools require setup, modeling, and expertise before the first answer. | *(Assumption — no competitive research on file.)* |
| P3 | Users cannot tell whether an AI answer is measured from their data, estimated, or invented. | Audit findings UX-03/UX-07, simulated ML paths *(verified)*. |
| P4 | The product presents too many overlapping entry points; new users cannot find the end-to-end path. | 26 Data Agent nav items + 10 Analytics modules + separate Decision Feed, Dashboards, Events *(verified: `DataAgent.tsx:72–125`)*. |

### 1.2 Primary use cases

1. **Upload → insight.** Upload CSV/XLSX/JSON, see a profile and preview, ask questions, get a concise evidence-backed answer.
2. **Sample → evaluate.** Try the product with a sample dataset before uploading real data.
3. **Analyze → decide.** Review KPIs, trends, anomalies; inspect a ranked recommendation with its evidence.
4. **Analyze → share.** Export or share a result (link, image, PDF) with truthful scope labeling.

### 1.3 Core workflow (the one default path)

```text
Bring in data → Understand data → Analyze → Inspect findings → Save or share
   Upload /        Preview +          Statistics,      Findings with     Export, share link,
   sample /        profile +          chat answer,     provenance        or dashboard
   connector       cleaning           KPIs/trends      (measured vs AI)
```

Every first-run experience, empty state, and navigation treatment should point at this path. Advanced tools remain directly reachable but are not on the default path.

### 1.4 Advanced workflows (retained, not default)

- Forecasting and scenario exploration.
- Multi-dataset comparison and joins.
- Behavioral segmentation.
- Dashboard authoring (drag-and-drop builder).
- Live connector sync (Google Sheets, databases, Shopify, S3, REST, webhooks).
- Indian business intelligence modules (churn, inventory, revenue, segmentation, sales).
- Event Engine (event ingestion, explorer, stats) — separate domain, see §5.

### 1.5 Explicit non-goals for this release

- Automated/scheduled report **delivery** (current implementation is a mocked timeout — ledger §4).
- Production ML training, clustering, or hyperparameter tuning (current implementation is simulated — ledger §3).
- Incident Intelligence, Entity Graph, Markdown-as-Logic, Production Intelligence (Planned — no implementation found).
- Autonomous multi-agent analysis pipelines (removed direction; remains deprecated).
- Replacing the authentication, billing/credit, or persistence architecture.

### 1.6 Scope boundaries

| In scope | Out of scope (this release) |
|---|---|
| Spreadsheet/sample/connector ingestion | Real-time streaming ingestion |
| Local statistics + AI interpretation | Server-side ML training |
| One active dataset workspace context | Multi-workspace tenancy management |
| Share links, image/PDF/CSV export | Scheduled delivery, WhatsApp delivery |
| Event Engine: keep existing routes truthful | Building out Event Monitoring/Search/Analytics placeholders |

### 1.7 Trust, privacy and transparency requirements

1. **Provenance labeling.** Every result is labeled as one of: *measured* (deterministic calculation on the stated rows), *estimated* (statistical inference with stated method), *AI interpretation* (model-generated text grounded in stated evidence), *example/sample* (illustrative, not user data), or *unavailable*. *(Verified need: UX-07 false-success risk, simulated ML outputs.)*
2. **Scope disclosure.** Every analytical result states dataset name/version, rows analyzed vs rows total, and active filters.
3. **Privacy honesty.** Marketing claims about in-browser processing must match the actual save/sync paths (cloud save persists rows remotely — ledger §2). Either the claim or the behavior must change; that decision is flagged for owner approval, not made here.
4. **No invented numbers.** AI output must never fabricate data, sources, model performance, or confidence. Confidence is not shown as a calibrated probability unless validated.
5. **Explicit AI invocation.** AI calls (and their credit cost) happen only on user action. No automatic analysis on upload or navigation. *(Verified: auto-analyze was removed; this requirement preserves that.)*

### 1.8 Measurable acceptance criteria (product level)

| ID | Criterion | Measure |
|---|---|---|
| BR-AC1 | A new signed-in user can go from upload to first evidence-backed answer without leaving the core path. | Single session, ≤ 5 primary actions *(target, assumption)*. |
| BR-AC2 | Every visible destination in navigation opens a working panel or a truthful unavailable state. | 100% of nav entries; zero silent blanks. |
| BR-AC3 | Every AI answer shows provenance and scope. | 100% of responses in the evaluation set (see AI contract doc). |
| BR-AC4 | No simulated output is presented as measured. | Zero occurrences in evaluation set and code review. |
| BR-AC5 | Visible workflow complexity reduced ~50%. | Count of default-path destinations: from 26 Data Agent entries + 10 Analytics modules to a target of ≤ 8 core + advanced groupings (see Disposition Matrix §methodology). |
| BR-AC6 | No regression in auth, credits, connectors, export, or existing routes. | Phase 0.2 regression matrix executed. |

---

## 2. Requirement layers

This program separates concerns that were previously bundled:

| Layer | Content | Document |
|---|---|---|
| Business requirements | User outcomes, scope, non-goals, trust behavior | This document |
| Functional requirements | Testable behaviors per capability | [PHASE_1_FUNCTIONAL_REQUIREMENTS.md](PHASE_1_FUNCTIONAL_REQUIREMENTS.md) |
| AI query contract | Pipeline, response spec, evaluation | [../ai/PHASE_1_QUERY_QUALITY_AND_RESPONSE_CONTRACT.md](../ai/PHASE_1_QUERY_QUALITY_AND_RESPONSE_CONTRACT.md) |
| Technical requirements | System/component/data/API/infra, current vs target | [../architecture/PHASE_1_CURRENT_VS_TARGET_ARCHITECTURE.md](../architecture/PHASE_1_CURRENT_VS_TARGET_ARCHITECTURE.md) |
| Feature dispositions | KEEP/CONSOLIDATE/MOVE/CONTEXTUAL/FIX/DEFER/DEPRECATE per capability | [PHASE_1_FEATURE_DISPOSITION_MATRIX.md](PHASE_1_FEATURE_DISPOSITION_MATRIX.md) |
| Approval gates | What requires sign-off before Phase 2 | [PHASE_1_APPROVAL_AND_ACCEPTANCE_CHECKLIST.md](PHASE_1_APPROVAL_AND_ACCEPTANCE_CHECKLIST.md) |

## 3. Verified facts vs assumptions

**Verified (source/browser evidence):** route inventory (41 routes), Data Agent 26-entry navigation in 5 groups (the adjacent code comment claiming "4 groups, 14 modules" is stale), Analytics 10 modules, simulated ML prompts, mocked scheduled reports, placeholder Event screens, dataset store fragmentation, privacy-claim mismatch, mobile nav ID mismatches, server-side AI context truncated to as few as 5 rows/15 columns for ordinary chat.

**Assumptions requiring owner confirmation:** primary user persona and frequency of use; which advanced tools are actually used; the ~50% complexity-reduction target's acceptable form; whether privacy marketing or persistence behavior changes; whether the Event Engine remains in the product at all.

## 4. Scope reduction estimate

Counted units are **visible workflow destinations** (navigation entries a user must choose between), not lines of code:

- Current: 26 Data Agent entries + 10 Analytics modules + Decision Feed + Dashboards + 8 Event routes ≈ **46 product destinations** across overlapping shells.
- Proposed: 5 primary destinations (Data, Analyze, Decide, Dashboards, Events) with advanced tools grouped contextually inside them ≈ **~20 visible choices** at any decision point.
- Estimated reduction: **~57% of visible decision points**, with zero feature deletions in this phase. Calculation detail in the Disposition Matrix §10.
