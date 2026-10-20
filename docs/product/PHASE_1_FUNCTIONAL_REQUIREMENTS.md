# SpaceForge Next — Phase 1
## Functional Requirements (Core Capabilities)

**Date:** 20 October 2026
**Status:** Specification only. Each requirement is one testable behavior or a tightly related group.
**Traceability:** BR (business requirement, see Product Scope doc) → FR (here) → existing component/API → acceptance test (Phase 0.2 regression matrix IDs reused where applicable).

States legend: every requirement must define **loading, empty, failure, partial, and unavailable** behavior unless marked N/A.

---

## FR-1 — File ingestion and preview

**User story:** As a business user, I upload a spreadsheet and immediately see what it contains, so I can trust the tool understands my data. (BR: P1, core workflow step 1)

- **Preconditions:** Signed in (or demo mode); no dataset required.
- **Inputs:** CSV, XLSX, JSON, PDF file (≤ 500 MB, single file); or a sample dataset selection.
- **Expected behavior:** File parses in the browser; preview shows columns, inferred types, row counts (total parsed vs retained sample); user lands on the Preview tab.
- **Outputs:** Active dataset in the workspace; optional cloud save.
- **Validation:** Unsupported type, corrupt file, and oversized file each fail with a specific message; no partial dataset is activated on failure.
- **States:** Loading (parse progress for large files); Empty (no file yet → upload prompt + sample option); Failure (parse error, save error — save failure must not present as success, UX-11); Partial (sampled rows → banner stating analyzed vs total rows); Unavailable: N/A.
- **Persistence:** Local library record (≤ 5,000 retained rows, ≤ 8 datasets — existing limits, disclosed); cloud save via `save-dataset` only on success acknowledgment.
- **Authorization:** Signed-in user; cloud save requires verified identity.
- **Existing implementation:** `src/components/data-agent/DataUpload.tsx`, `src/lib/streamingParser.ts`, `src/lib/datasetLibrary.ts`, `supabase/functions/save-dataset/index.ts`.
- **Acceptance tests:** R-A01 (format fixtures), R-A02 (failed save ≠ false success).
- **Regression risks:** Parser changes affect all downstream analytics; localStorage quota.

## FR-2 — Dataset preview, profiling and cleaning

**User story:** As a user, I see my data's shape and quality, and I can apply cleaning without losing my original data. (Core step 2)

- **Preconditions:** Active dataset loaded.
- **Inputs:** Active dataset rows; cleaning suggestions (AI-assisted, user-approved).
- **Expected behavior:** Preview grid, per-column type inference and quality indicators; cleaning produces a **new cleaned version**; the original remains recoverable; all consumers (Analytics, Decisions, Reports) read the same declared version.
- **Outputs:** Cleaned dataset version; version indicator in UI.
- **Validation:** An empty or malformed cleaning response never replaces the active rows (current `cleanedData: []` truthiness defect — `DataAgent.tsx:273–284`).
- **States:** Loading; Empty (no dataset → redirect to upload); Failure (cleaning error → original retained, error shown); Partial (some rows dropped → counts shown); Unavailable: N/A.
- **Persistence:** Cleaned version persists across reloads; raw/cleaned choice is explicit and durable.
- **Authorization:** Owner of the local/cloud dataset.
- **Existing implementation:** `DataPreview.tsx`, `DataAgent.tsx`, `schemaNormalizer.ts`, `piiScanner.ts`.
- **Acceptance tests:** R-A03 (empty cleaning never loses rows), version readback.
- **Regression risks:** Version propagation touches every analytics consumer.

## FR-3 — Statistics and profiling

**User story:** As a user, I get accurate descriptive statistics computed deterministically, so numerical answers do not depend on AI. (Core step 3; stats-first principle)

- **Preconditions:** Active dataset.
- **Inputs:** Dataset rows (declared scope), selected columns.
- **Expected behavior:** Deterministic local computation of means, sums, distributions, correlations, outliers; temporal measures only when a real date column exists and is sorted by date.
- **Outputs:** Statistics objects consumed by UI panels and by AI context builders.
- **Validation:** Null/empty/nonfinite inputs handled per documented estimators; outlier rates bounded ≤ 100%; no placeholder growth arrays presented as results.
- **States:** Loading; Empty (no numeric columns → explanatory state); Failure (computation error → specific message); Partial (some columns uncomputable → marked); Unavailable: N/A.
- **Persistence:** Results may be cached; cache keys include dataset version and filter scope.
- **Authorization:** None beyond dataset access.
- **Existing implementation:** `src/lib/statisticsEngine.ts`, `advancedStats.ts`, `localStats.ts`.
- **Acceptance tests:** R-A04 (reference values), R-A05 (growth/outlier counterexamples fixed).
- **Regression risks:** Statistics feed AI prompts; errors propagate into AI answers.

## FR-4 — AI chat with data (primary AI entry)

**User story:** As a user, I ask a plain-English question and get a concise answer grounded in my data, with evidence I can inspect. (Core step 3; BR-AC3)

- **Preconditions:** Active dataset; signed in; credits available.
- **Inputs:** User question; active dataset version; active filters; selected reasoning mode.
- **Expected behavior:** Follows the Phase 1 query pipeline (see AI contract doc): resolve context → bounded plan → validate → deterministic calc where possible → concise grounded answer → structured evidence to UI.
- **Outputs:** Answer text (plain, no markdown artifacts), evidence items, provenance label, one suggested next step.
- **Validation:** Question ambiguity that prevents a reliable answer → one clarifying question; unsupported request → explicit statement of limitation.
- **States:** Loading (with cancel); Empty (no dataset → prompt to load); Failure (API/auth/credit error → specific recovery); Partial (some evidence unavailable → stated); Unavailable (credits exhausted → 402 state with upgrade path, existing behavior preserved).
- **Persistence:** Conversation and run saved to History (latest-only snapshot behavior preserved).
- **Authorization:** Verified identity required on the edge function (Sprint A hardening); credit deduction per existing rules.
- **Existing implementation:** `DataChat.tsx`, `NaturalLanguageEngine.tsx`, `services/api.ts`, `supabase/functions/data-agent/index.ts`.
- **Acceptance tests:** AI evaluation set (AI contract doc §6); R-AI01 (mode honored per path).
- **Regression risks:** Prompt/contract changes alter all AI surfaces; credit billing must not change silently.

## FR-5 — Analytics Hub modules (core set)

**User story:** As a user, I explore KPIs, trends, forecasts and anomalies of the same dataset in one place. (Core step 3)

- **Preconditions:** Active dataset.
- **Inputs:** Active dataset version, global date filter, saved views.
- **Expected behavior:** Seven core modules (Health, KPIs, Insights, Trends, Forecast, Anomalies, Decisions) render from the same scoped rows; invalid module URLs show a recovery state, never a silent fallback (UX-10).
- **Outputs:** Module panels; provenance labels per result.
- **Validation:** Filter changes visibly recompute results; sampled scope disclosed.
- **States:** Loading (per module); Empty (no dataset → shared empty state); Failure (module error → contained, recoverable); Partial (module unavailable for data shape → stated); Unavailable (module requires date column → stated).
- **Persistence:** Saved views per dataset; latest-only snapshots.
- **Authorization:** Dataset owner.
- **Existing implementation:** `AnalyticsShell.tsx` + lazy panels.
- **Acceptance tests:** Module-open matrix; invalid-route recovery; filter effect checks.
- **Regression risks:** Shared props contract changes affect all ten current modules.

## FR-6 — Decision Feed and recommendations

**User story:** As a user, I see ranked, evidence-backed actions for my data — and I can always tell real findings from examples. (Core step 4)

- **Preconditions:** Active dataset (for live findings).
- **Inputs:** Active dataset version; explicit generation action.
- **Expected behavior:** Live findings generated from the declared dataset; example content always labeled as example; generation failure shows a failure state, never examples under a connected-data heading (UX-07). Action buttons must reflect reality: the current "Act" button only shows a success toast with no queued action (`DecisionFeed.tsx:128–138`) and "refreshed continuously" copy is unsupported by the mount-only read (`:90–100,165–166`) — both must become truthful (real action, disabled state, or honest label).
- **Outputs:** Ranked decision cards with evidence links, impact, uncertainty; share action.
- **Validation:** No live card without traceable evidence records/statistics.
- **States:** Loading; Empty (no dataset → labeled examples); Failure (explicit error + retry); Partial (some analyses failed → marked); Unavailable: N/A.
- **Persistence:** Latest-only decision snapshot per dataset.
- **Authorization:** Owner; sharing creates public token (existing behavior).
- **Existing implementation:** `DecisionFeed.tsx`, `decisionGenerator.ts`, `DecisionIntelligence.tsx`.
- **Acceptance tests:** R-B01 (provenance separation), R-B02 (share scope).
- **Regression risks:** Legacy mirror read (`DecisionFeed.tsx:90–100`) must converge on the shared dataset context.

## FR-7 — Save, export and share

**User story:** As a user, I can export or share a result, and the recipient sees exactly the scope I shared. (Core step 5)

- **Preconditions:** A result exists (dashboard, report, decision, chart).
- **Inputs:** Export format (PNG/PDF/CSV) or share-link creation.
- **Expected behavior:** Export reflects current scope/filters; share link carries a snapshot with dataset name, scope, and provenance; confirmation shown only after actual success.
- **Outputs:** File download or public `/shared/:token` URL.
- **Validation:** Truncation disclosed; revoked/expired links show truthful states.
- **States:** Loading (generation); Empty: N/A; Failure (export/share error → retry, no false success); Partial (truncated export → disclosed); Unavailable (share backend down → stated).
- **Persistence:** Share documents and snapshots server-side; dashboards saved per owner.
- **Authorization:** Owner creates; public token reads; SEC-01 identity verification fix is a **separate approved security scope**.
- **Existing implementation:** `usePdfExport.tsx`, `ShareLinkButton.tsx`, `buildShareSnapshot.ts`, `share-dashboard` function, `SharedDashboard.tsx`.
- **Acceptance tests:** R-C04 (export scope/Unicode), R-C05 (share lifecycle).
- **Regression risks:** Snapshot format changes break existing shared links — must remain backward compatible.

## FR-8 — Navigation and capability availability

**User story:** As a user, every destination I can click opens something truthful. (BR-AC2)

- **Preconditions:** Any signed-in product page.
- **Expected behavior:** One navigation registry drives desktop sidebar, mobile nav, and Analytics rail; every entry maps to a mounted panel or a labeled unavailable/planned state; mobile IDs match mounted panels (UX-01); Event destinations reachable on mobile (UX-02).
- **States:** Unavailable capabilities labeled *Planned* / *Preview* / *Unavailable* — never implied to unlock later without implementation (UX-05).
- **Existing implementation:** `DataAgent.tsx` nav groups, `MobileBottomNav.tsx`, `ResponsiveSidebar.tsx`, `AppShell.tsx`, `AnalyticsShell.tsx`.
- **Acceptance tests:** R-U01–R-U04.
- **Regression risks:** Registry consolidation touches all shells; legacy routes preserved.

## FR-9 — Authentication and workspace context

**User story:** As a user, my session, data and credits are mine alone, and failures are visible. (BR: trust)

- **Expected behavior:** Existing Firebase email/password + Google flows preserved; profile sync failures surfaced with retry (UX-11); local dataset keys scoped per user (SEC-08 — separate security approval); onboarding tour never overlays auth (UX-06).
- **States:** Loading (auth resolution); Empty: N/A; Failure (sync error visible); Partial: N/A; Unavailable (provider misconfiguration → truthful message).
- **Existing implementation:** `useAuth.tsx`, `Auth.tsx`, `sync-profile` function, `useOnboarding.tsx`.
- **Acceptance tests:** R-E01.
- **Regression risks:** Auth changes affect every edge function call path.

---

## Traceability index

| BR | FRs | Key existing code | Tests |
|---|---|---|---|
| P1/Core step 1 | FR-1 | DataUpload, streamingParser, save-dataset | R-A01, R-A02 |
| Core step 2 | FR-2 | DataPreview, DataAgent, datasetLibrary | R-A03 |
| Core step 3 | FR-3, FR-4, FR-5 | statisticsEngine, DataChat, AnalyticsShell | R-A04/05, R-AI01, eval set |
| Core step 4 | FR-6 | DecisionFeed, decisionGenerator | R-B01, R-B02 |
| Core step 5 | FR-7 | usePdfExport, share-dashboard | R-C04, R-C05 |
| P4 (complexity) | FR-8 | nav components, AppShell | R-U01–U04 |
| P3 (trust) | FR-4, FR-6, FR-9 | outputEnvelope, useAuth | eval set, R-E01 |
