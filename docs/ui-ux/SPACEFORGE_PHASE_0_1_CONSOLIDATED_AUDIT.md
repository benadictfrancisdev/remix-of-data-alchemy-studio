# SpaceForge Next — Phase 0.1
## Consolidated Product Architecture and UI/UX Forensic Audit

**Prepared for:** Benadict Francis / SpaceForge  
**Audit date:** 17 October 2026  
**Phase:** Read-only assessment and architecture proposal  
**Delivery:** One document combining product inventory, UI forensic audit, information architecture, design system, validation strategy, and implementation roadmap.

> **Executive decision:** Proceed to a controlled redesign only after approval. The repository contains substantial product foundations, but it does not establish a fully integrated, tenant-isolated, validated Enterprise Intelligence Cloud. Screen availability is not proof of operational readiness.

---

## 1. Executive assessment

SpaceForge currently combines a spreadsheet/data workspace, an Analytics Hub, a Decision Feed, a dashboard authoring tool, reporting tools, and an Event Engine. It also contains marketing, documentation, company, pricing, and shared-output routes. These are not yet one coherent workspace experience: navigation, active dataset state, authentication presentation, and output provenance differ between domains.

The most important redesign objective is **coherence and trustworthy evidence**, not additional futuristic styling. Existing dark-space presentation and semantic UI primitives provide a foundation. A shared shell, consistent navigation registry, clear capability states, and one explicit dataset/workspace context would deliver greater value than adding new pages.

### Main findings

1. **Product boundaries are fragmented.** Data Agent, Analytics, dashboard authoring, and Events use different shells and sometimes different copies of the same dataset.
2. **Mobile navigation has correctness gaps.** Several Data Agent mobile destinations use identifiers that do not match mounted panels. The Event Engine sidebar disappears on mobile without an equivalent replacement.
3. **Several Event routes are placeholders.** Monitoring, Search, Analytics, and Settings render fixed states. Data ingestion does not automatically make these working implementations.
4. **Some analytics outputs are simulations.** Backend prompts explicitly request simulated ML training, clustering points, and tuning results. These cannot be represented as validated model training or measured performance.
5. **Privacy claims exceed implementation evidence.** Local processing exists, but upload/save paths can persist raw rows remotely and summaries can include original categorical values.
6. **Identity and authorization require separate security review.** Static inspection found unverified identity handling in sharing, caller-supplied organization selection in event queries, and privileged scheduling without an evident caller boundary.
7. **No automated certification suite was located.** The root package has no test script; repository discovery found no conventional test/spec files. Existing preview compilation is not numerical, security, or functional certification.
8. **Requested future domains are not proven implemented.** Incident Intelligence, Markdown-as-Logic, Entity Graph, and Production Intelligence are not dedicated working frontend modules in the inspected repository.

### What was and was not done

**Done:** repository discovery; targeted source/configuration review across routes, shells, data/state, analytics, integrations, authentication, events, reporting, and validation; public browser checks; documentation creation.

**Not done:** application redesign; application-source edits; new dependencies; schema changes; deployments; data migrations; sample-event ingestion; payments; outbound email; external connector execution; authenticated end-to-end certification; current hosted permission/provider-settings inspection.

Existing backend technologies are described only where necessary to understand source evidence. This phase introduces no new platform, integration, authentication scheme, database, schema, or API contract.

---

## 2. Evidence methodology and limitations

### 2.1 Evidence levels

- **Source verified:** a behavior or structure is directly present in the inspected code. This does not prove the deployed behavior.
- **Browser observed:** the stated public/signed-out route or layout was actually opened during this audit.
- **Unverified runtime:** implementation exists but its complete real-user flow was not exercised.
- **Recommendation:** a proposed change, not current functionality.
- **Future plan:** a domain or capability requiring a later discovery and implementation phase.

References use repository-relative paths and line ranges from this audit snapshot; subsequent edits can move line numbers.

### 2.2 Repository scope

Discovery identified **41 route declarations, including the wildcard**, **322 TSX files**, **80 TS files**, **one CSS file**, and **32 SQL files**, excluding dependencies, Git metadata, and generated distribution files. These totals include auxiliary source such as the video project; they are discovery counts, not a claim that every line was exhaustively reviewed.

The audit used targeted deep review of the files supporting the major product flows. It did not formally prove correctness of every component, migration, or deployment artifact. An inspected function source exists for `events-query`; an earlier discovery result that missed it was superseded by a direct file read.

### 2.3 Browser observations

Public checks used Chromium at **1280 × 1800**. Narrow-screen checks used **390 × 844**. The session was signed out and had no uploaded dataset.

| Route / flow | Observed outcome | Verification boundary |
|---|---|---|
| `/` | Homepage rendered; H1 “Data in. Clarity out.” | No interaction/performance certification |
| `/data-agent` | Redirected to `/auth`; welcome tour appeared over sign-in | Authenticated workspace not exercised |
| `/analytics` | No-dataset state and Data Agent action | Loaded analytics not exercised |
| `/decisions` | Explicit example/demo decisions displayed | Real-data generation not exercised |
| `/dashboards` | Empty authoring canvas and controls rendered | Save/export/share not exercised |
| `/app/events` | Sign-in-required state; sample-generation action still visible | No sample data written |
| `/app/events/explorer` | Filters and sign-in-required state | Query/pagination not exercised |
| Event Sources | Static catalog and unconditional empty state | Real connection onboarding not verified |
| Event Monitoring/Search/Analytics/Settings | Fixed placeholder states | Not working operational screens |
| `/auth` | Email/password and Google controls rendered | Sign-up, provider configuration, and sign-in not verified |

Across the **13 desktop route visits**, no uncaught page errors or document-level horizontal overflow were observed. Narrow-screen visits to Data Agent/auth, Analytics, and Events also showed no document-level horizontal overflow. These observations do **not** establish accessibility, table usability, full responsive coverage, or authenticated correctness.

A dedicated mobile Event check confirmed `aside` had `display: none` and zero width. Screenshot review confirmed no replacement menu was visible. Desktop screenshots also confirmed the tour covering the sign-in page and disconnected empty-state presentation.

The existing preview log recorded **build OK at 07:16:12 UTC on 17 October 2026**. No manual build or typecheck was run for this documentation-only task. No test suite was executed because none was located.

---

## 3. Product inventory and capability classification

### 3.1 Classification rules

Use exactly these statuses for major capabilities:

- **Implemented and verified:** the named acceptance boundary was exercised, not simply found in source.
- **Implemented but unverified:** implementation exists, but the full real-user flow remains unchecked.
- **Partially implemented:** meaningful parts exist, with missing behavior or contracts.
- **UI only:** presentation exists without its advertised operation.
- **Mock or placeholder:** fixed, simulated, or illustrative output replaces real behavior.
- **Planned:** target concept without a dedicated implementation found.
- **Deprecated:** intentionally removed or obsolete behavior with evidence.

No major authenticated capability is certified “implemented and verified” by this audit.

### 3.2 Major capabilities

| Capability | Status | Actual evidence / dependency / limitation |
|---|---|---|
| Public website and company content | Implemented but unverified | Routes and semantic SEO components exist; homepage render observed. Search rankings and hosted indexing not certified. |
| Authentication | Implemented but unverified | Firebase email/password and Google flows in `src/hooks/useAuth.tsx:70–104`; profile sync uses a function. Hosted provider settings and successful login not checked. |
| Data Alchemy Studio / Data Agent | Implemented but unverified | Existing workspace at `/data-agent`; 26 navigation entries across five groups in `src/pages/DataAgent.tsx:72–125`. No separate implemented “Data Alchemy Studio” app route found. |
| File ingestion and preview | Implemented but unverified | Upload, browser parsing, persistent sample library, and cloud-save paths exist. Raw persistence and dataset limits need explicit product disclosure. |
| Dataset continuity across domains | Partially implemented | Analytics uses local library; Decision Feed uses a legacy mirror; builder reads remote datasets. Cleaning is workspace-local. |
| Statistics / profiling | Partially implemented | Numerical routines exist, but date-growth fields are placeholders and numerical edge cases remain unvalidated. |
| Analytics Hub | Implemented but unverified | Ten modules in `src/components/analytics/AnalyticsShell.tsx:36–47`; lazy-loaded panels consume active local dataset. |
| Decision Intelligence / Decision Fabric foundation | Partially implemented | Recommendations, simulation-related tools, and feed exist. No proven unified evidence/action/ownership lifecycle. “Decision Fabric” is a target domain label, not a new implemented subsystem. |
| Decision Feed | Partially implemented | Real local-data generation path plus labeled example fallback; messaging/delivery actions incomplete. |
| Dashboard authoring / Power BI-style tools | Implemented but unverified | Builder, field wells, chart types, filters, calculated fields, exports and saved-document source exist. This is not evidence of external Power BI integration. |
| Report generation and PDF/text export | Partially implemented | Local evidence and AI synthesis paths exist; partial-analysis handling, freshness, pagination and truncation need validation. |
| Scheduled report delivery | Mock or placeholder | `ScheduledReportsPanel.tsx:226–237` delays, marks success and announces delivery without generating/sending a report. |
| AI chat / research / scientist | Implemented but unverified | Multiple assistant panels and action-based functions exist; groundedness, cost, continuity and real-user output not certified. |
| Model/reasoning mode switcher | Partially implemented | Auto/Swift/Core/Deep UI; preference propagation differs between helper and direct service invocation; not honored uniformly by four advertised endpoints. |
| AI ML prediction / clustering / tuning | Mock or placeholder | `data-agent/index.ts:883–1000` requests simulated training, generated clustering data and simulated tuning metrics. |
| Forecasting | Partially implemented | Statistical and AI forecasting paths exist; not uniformly validated by timestamp-aware holdout tests or calibrated intervals. |
| Indian Intelligence | Implemented but unverified | Churn, inventory, revenue, segmentation and sales panels mounted in Data Agent; connector/service and statistical validity remain unverified. |
| Live Connectors | Implemented but unverified | Dedicated connector handler with verified identity and encrypted credentials exists; all external sources need real-account workflow verification. |
| Connector sync scheduling | Partially implemented | Execution handler exists; caller authorization, operational scheduler configuration and durable delivery not certified. Distinct from the mocked report scheduler. |
| Event dashboard | Partially implemented | API-backed stats and sample-ingestion action; several metrics are proxies/null rather than measured telemetry. |
| Event Explorer and Details | Partially implemented | Query and detail read paths exist; organization authorization, stable cursor handling and direct-read identity need verification. |
| Event timeline | Partially implemented | Event timestamps/details provide adjacent foundations; no independently validated end-to-end timeline capability was established. |
| Event source onboarding | UI only | Static connector catalog, not a working onboarding workflow (`EventSources.tsx:22–42`). |
| Event Monitoring / Search / Analytics / Settings | Mock or placeholder | Fixed `StateView` returns in respective files; not data-unlocked implementations. |
| Shared outputs / leaderboard | Partially implemented | Token links, access options, revocation and discovery exist; identity verification and listing consent require review. |
| Collaboration / workspace sharing | Partially implemented | Collaboration hooks and sharing infrastructure exist; coherent role/workspace context across domains not proven. |
| Latest feature snapshot storage | Partially implemented | Latest-only per user/feature/dataset behavior exists; delete-then-insert replacement is not atomic. Not a full audit-history ledger. |
| Privacy / governance | Partially implemented | PII scanning, tokenization and summaries exist; raw remote saves and categorical summary leakage contradict absolute privacy wording. |
| Incident Intelligence | Planned | No dedicated frontend route/module for grouping, assignment, investigation and resolution found. Event severity is not incident management. |
| Markdown-as-Logic | Planned | No executable Markdown rule-domain contract found. Narrative text and formula editing are not equivalent. |
| Entity Graph | Planned | `entity_id` and KPI dependency visualization are foundations, not a proven navigable business-entity graph. |
| Production Intelligence | Planned | Existing Events/status tools are adjacent foundations; no dedicated production intelligence lifecycle verified. |
| Former autonomous upload analysis | Deprecated | Earlier product direction removed automatic analysis; validate current mounts/triggers before asserting all AI calls are opt-in. Unused autonomous-related source alone is not proof of active behavior. |

### 3.3 Actual route families

`src/App.tsx:106–147` defines a flat route registry:

- **Public/company:** `/`, `/about`, `/about-spaceforge`, `/founder`, `/about/founder`, `/benadict-francis`, `/blog` and two article routes, `/privacy`, `/terms`.
- **Product explanation/conversion:** `/platform`, `/cognitive`, `/persona-reports`, `/pricing`, `/use-cases`, `/compare`, `/ai-data-analysis`, `/forecasting`, `/anomaly-detection`, `/decision-intelligence`, `/ai-cfo`.
- **Support:** `/docs`.
- **Product workflows:** `/data-agent`, `/analytics`, `/analytics/:module`, `/decisions`, `/dashboards`, `/analyze/:slug`.
- **Shared/public outputs:** `/shared/:token`, `/leaderboard`.
- **Identity:** `/auth`.
- **Events:** `/app/events`, `/app/events/explorer`, `/app/events/explorer/:eventId`, `/app/events/sources`, `/app/events/monitoring`, `/app/events/search`, `/app/events/analytics`, `/app/events/settings`.
- **Fallback:** `*`.

The feature explanation URLs render a reusable `FeaturePage`; they are not separate implementations of forecasting, anomaly detection or CFO reporting. Founder aliases should not be mistaken for separate product pages.

---

## 4. UI/UX forensic audit

### 4.1 Priority issues

| ID | Priority | Finding and evidence | User consequence | Recommended acceptance boundary |
|---|---|---|---|---|
| UX-01 | P1 | Mobile tabs emit `powerbi`, `connect`, `nlp`, `ml`, `dashboard`, `stream`; Data Agent uses different identifiers. `MobileBottomNav.tsx:38–55`; `DataAgent.tsx:624–627`. | Taps can select an unmatched panel. | Every enabled mobile destination maps to a registered module; unknown IDs show recovery, never blank content. |
| UX-02 | P1 | Event sidebar is `hidden md:flex`; no replacement in `AppShell.tsx:54–182`. Browser confirmed. | Phone users lose event navigation. | All existing event destinations accessible with keyboard and touch at 390px. |
| UX-03 | P1 | Analytics, Feed and Builder use distinct dataset stores. `datasetLibrary.ts`, `DecisionFeed.tsx:90–100`, `Dashboards.tsx:84–94`. | Results may refer to different rows or versions. | Every result displays dataset ID/version, scope, sample size and filters. |
| UX-04 | P1 | Cleaning updates workspace React state only. `DataAgent.tsx:273–284`. | “Cleaned” analysis and downstream analytics can diverge. | Explicit raw/cleaned version choice persists and all consumers agree. |
| UX-05 | P1 | Event placeholders promise capabilities available “after ingestion,” despite fixed implementation. | Users expect features that will not unlock. | Availability states are truthful: unavailable, planned, preview, or operational. |
| UX-06 | P2 | Tour appeared above the auth screen following Data Agent redirect; global overlay/provider in `App.tsx`. | Sign-in is obstructed before a usable workspace exists. | Tour only appears inside an eligible authenticated or intentional demo context. |
| UX-07 | P2 | Feed generator failure can return samples while connected-data presentation remains. `DecisionFeed.tsx:102–113,183`. | Example advice can be mistaken for real findings. | Generation failure shows explicit failure/partial state; samples always labeled. |
| UX-08 | P2 | Event command search is an input without results; notification button has no handler. `AppShell.tsx:141–179`. | Functional-looking controls do nothing. | Implement behavior or remove/disable with truthful availability label. |
| UX-09 | P2 | Collapsed event links hide visible labels without accessible names. `AppShell.tsx:84–99`. | Keyboard/screen-reader navigation becomes ambiguous. | Every icon-only action/link has a name and visible focus. |
| UX-10 | P2 | Invalid analytics module silently renders overview. `AnalyticsShell.tsx:210–215`. | Broken URLs are hidden and user intent is lost. | Explicit invalid-module state with a recovery destination. |
| UX-11 | P2 | Storage writes and profile sync can swallow errors. `datasetLibrary.ts:42–68`; `useAuth.tsx:51–55`. | UI can imply persistence succeeded when it did not. | Failed persistence/sync has a retryable state and never claims success. |

### 4.2 Duplicate tools versus legitimate separate jobs

Forecasting, recommendations, executive narrative, KPIs, charts and dashboards appear across Data Agent and Analytics. Do not delete implementations merely because their names overlap. Classify their jobs first:

- **Explore:** inspect data and ask questions.
- **Analyze:** compute measures and compare evidence.
- **Decide:** prioritize a recommendation and inspect its evidence.
- **Author:** arrange a reusable dashboard/report.
- **Operate:** monitor business-system events.

The problem is duplicated entry points and context, not necessarily duplicated algorithms. A canonical destination can expose the same underlying panel while retaining backward-compatible routes.

### 4.3 Trust and messaging

The homepage browser observation included “raw data stays in-browser,” rating/report-volume statements, and rapid-decision claims. This audit did not verify the supporting external evidence for ratings, report counts, ranking, or latency claims. Keep externally verifiable achievement wording separate from unmeasured performance/product guarantees.

For analytics, display **measured**, **estimated**, **AI-generated**, **sampled**, and **illustrative** as distinct provenance types. A recommendation should expose supporting records/statistics, assumptions, timeframe, uncertainty and method. “AI confidence” is not a calibrated probability unless validation establishes it.

---

## 5. Architecture, integration and reliability risks

### 5.1 Existing frontend structure

React 18, Vite 5, TypeScript, Tailwind v3 and router-based lazy page loading form the frontend. Global providers include query caching, theme, Firebase authentication, onboarding, tooltips, toasts and error boundaries. Existing primitives under `src/components/spaceforge/` cover layout, typography, state views and data display.

State currently spans component state, localStorage/sessionStorage, a local dataset library, a legacy Decision Feed mirror, query caching, remote dataset documents and collaboration hooks. There is no proven single domain-wide workspace context.

### 5.2 Identity boundaries

`useAuth.tsx` exposes a lightweight session object derived from Firebase. Function requests can receive a Firebase ID token through `invokeEdgeFunction` and a globally patched invocation client. Direct database calls do not automatically receive that same identity bridge.

**Implication:** a Firebase login must not be assumed to establish authorization for every direct dataset/detail query. Preserve existing identity behavior during visual redesign; resolve bridge ownership only through an explicitly approved security/integration change.

### 5.3 Priority static security findings

These are **source-level risks**, not confirmed live exploitation or proof of current hosted settings.

| ID | Severity | Evidence | Required later validation |
|---|---|---|---|
| SEC-01 | Critical | Sharing helper decodes JWT payload without signature verification and uses asserted owner identity. `share-dashboard/index.ts:103–114,201–269`. | Tampered/expired/wrong-audience tokens rejected before any privileged owner operation. |
| SEC-02 | High | Event query accepts `body.orgId`, uses a privileged client, and does not visibly check membership before `.eq('org_id', orgId)`. `events-query/index.ts:35–54`. | User A cannot select organization B or read any of its event rows. |
| SEC-03 | High | Scheduler reads caller-provided job ID and performs privileged execution without an evident caller gate. `scheduled-sync/index.ts:148–178`. | Verified caller/service credential and job ownership enforced before execution. |
| SEC-04 | High | Generic connector fetch accepts supplied configuration and outbound URLs without a comparable identity boundary. `fetch-connector-data/index.ts:73–89,300–320,349–383`. | Auth, outbound allowlist, private-address rejection and resource bounds tested. |
| SEC-05 | High | Workspace bootstrap RPC accepts `_uid`; migration grants execution without evident caller binding. `20260718073431_b6aa127d-a710-4cda-83ab-f120221d7404.sql:400–431`. | Effective grants and inability to mutate another identity checked in a controlled environment. |
| SEC-06 | High | Historical migrations include authenticated insert policies with `WITH CHECK (true)`. `20260403125837_1c22e2ef-a3fd-4757-b7fe-eebdf7c477bd.sql:36–48,67–70,108–111`. | Inspect effective deployed policies and later migration overrides before concluding current exposure. |
| SEC-07 | High | Event ingestion passes supplied `source_id` without explicit same-workspace validation. `events-ingest/index.ts:38–59`. | Cross-organization references rejected. |
| SEC-08 | Medium | Shared local-storage keys are not user-scoped; sign-out only signs out Firebase. `datasetLibrary.ts:15–28`; `useAuth.tsx:108–110`. | Different users of the same browser cannot view previous user's local data. |
| SEC-09 | Medium | Public share discovery includes eligible tokens without a separate listing opt-in; password hashing/attempt controls need review. `share-dashboard/index.ts:124–138,175–214`. | Explicit public-listing consent, password-attempt limits and revocation tested. |
| SEC-10 | Medium | Webhook accepts identifier-based ingestion, stores payload and selected headers without an evident signature check. `webhook-receiver/index.ts:21–75`. | Signature/replay/owner/retention rules established and tested. |

Do not silently bundle these fixes into a frontend restyling phase. Security work needs explicit scope, reviewed contracts and negative tests.

### 5.4 API contracts

Many functions intend `{success, data/error}` responses and meaningful HTTP statuses. The global invocation patch can convert a non-2xx JSON response into `{data: parsed, error: null}` (`patchSupabaseFunctions.ts:83–105`). Callers that check only transport `error` may interpret failure as completion.

A future typed adapter should consistently distinguish network errors, authorization, rate limiting, credit exhaustion, domain failures, partial results and success. Preserve existing contracts until consumers are mapped; do not invent replacement response schemas in this phase.

`ingestSampleEvents` returns inserted count or zero without checking every application failure (`eventsApi.ts:70–89`). Event ingestion silently bounds batches to 1,000 and accepts fields that are not mapped. These must be explicit contract behaviors, not invisible losses.

### 5.5 Event pagination and metrics

`events-query/index.ts:65–70` sorts by timestamp and ID, but filters its cursor by timestamp alone. Events sharing the boundary timestamp can be skipped. Validate stable compound cursor behavior against equal-timestamp fixtures.

`events-stats/index.ts:59–66` uses connected sources as active-stream count, derives a quality figure from failure count, and leaves processing/storage values null. Label proxies and unavailable measures rather than presenting them as actual telemetry.

### 5.6 Dataset persistence and history

The local library caps persisted data at **5,000 leading rows and eight datasets**; same-name saves replace earlier entries (`datasetLibrary.ts:18–19,78–91`). These are observed implementation limits, not recommended new limits. Leading-row truncation is not a representative random sample.

Cleaning, local persistence, cloud persistence and report freshness need a common version/provenance contract. Do not show an original row count beside sampled calculations without disclosing the analyzed count.

Feature history is latest-only per **user + feature + dataset**, not one record globally per dataset. Its delete-then-insert sequence can lose the previous snapshot if the insert fails (`feature-history/index.ts:41–75`). Atomic replacement and uniqueness need later approval and verification.

### 5.7 AI/model-selection integrity

`aiModels.ts:15–19` exposes four reasoning modes and indicative credit text. `edgeFunctions.ts:5–6,31–34` injects the preference for four functions, but source review found the main service invokes directly without injecting it (`services/api.ts:114–115`) and multiple endpoints retain fixed model choices.

Therefore the statement “the selected mode is applied to every analysis” is not established. Verify each call path, fallback behavior and charged cost before promoting the selector as universal. Keep vendor model names out of customer-facing copy; validate the current server-side catalog independently rather than inventing supported identifiers.

### 5.8 Numerical and reporting integrity

- Numeric profiling and percentile/IQR routines exist (`statisticsEngine.ts:331–399`), but correlation coercion admits empty/null values as zeros (`:464–466`).
- Date growth arrays are empty, average growth zero and direction stable (`:430–452`): those outputs are placeholders, not inferred time-series results.
- Column-level outlier counts divided by row count can exceed 100% (`:495–496`). Define whether the measure is affected rows, affected cells or per-column outliers.
- Advanced inference uses approximations and has degenerate-input risks (`advancedStats.ts:32–52,69–72`). Define estimators and reject nonfinite results.
- Several temporal calculations split row order rather than sort explicit dates (`statisticsEngine.ts:263–275`; `advancedStats.ts:107–121,162–180`).
- Report generation launches five analyses plus synthesis, treats fulfillment separately from returned application error, and can announce completion despite partial failures (`ReportGenerator.tsx:232–285`).
- Report freshness detection uses serialized length of the first 50 rows and row count, missing same-length changes (`ReportGenerator.tsx:202–205`).
- Some report sections substitute generic affirmative statements for missing findings (`AutoReportEngine.tsx:68–98`).
- PDF output contains explicit truncation paths (`usePdfExport.tsx:512`); truncation must be disclosed.

---

## 6. Proposed unified information architecture

**Recommendation only. No new routes or pages are created in this phase.**

### 6.1 Navigation model

| Primary destination | Existing capability/route mapping | Domain role |
|---|---|---|
| Overview | `/analytics/overview` | Current dataset's business health; show event operational health separately. |
| Data Intelligence | `/data-agent`; existing upload/preview/connectors/statistics panels | Bring in, profile, clean and inspect data. |
| Analytics | Existing `/analytics/:module` routes | KPIs, insights, trends, forecasts, anomalies, segments and comparison. |
| Decision Fabric | `/decisions`; `/analytics/recommendations`; existing decision panels | Prioritize decisions and trace evidence; do not imply action execution. |
| Dashboards & Reports | `/dashboards`; `/analytics/ceo`; existing report panels | Author and distribute outputs. |
| Event Engine | Existing `/app/events/*` | Event dashboard, exploration and details; other destinations marked unavailable until implemented. |
| Administration | Existing status/history panels and event settings placeholder | Account/workspace configuration and diagnostics, only where operational. |

**AI is a contextual interaction layer**, not another disconnected analytics application. Existing chat/scientist/research panels can initially be exposed under one consistent entry pattern without pretending their agent behavior is already unified.

**Incident Intelligence, Entity Graph, Markdown-as-Logic and Production Intelligence** remain future connected domains. Do not create their pages merely to fill navigation. Later discovery must establish inputs, ownership, execution semantics, persistence and acceptance criteria first.

### 6.2 Proposed shell composition

```text
Public website / pricing / documentation
                 |
            Existing sign-in
                 |
+----------------------------------------------------------+
| Product identity | workspace/context | search* | account  |
+------------------+---------------------------------------+
| Domain navigation| Active dataset / scope / provenance   |
|                  | Page title + primary action           |
|                  |                                       |
|                  | Existing tool / analysis / output      |
|                  |                                       |
|                  | Optional evidence / AI side panel     |
+------------------+---------------------------------------+
* Only exposed as operational search when implemented.
```

Use a single registry to define valid destinations, labels, icons, availability and mobile behavior. Retain legacy URLs and preserve browser Back/Forward. Data Agent currently stores its selected panel in local component state; deep-linking tabs is a future frontend contract, not existing functionality.

### 6.3 Workspace interaction model

A future context model should explicitly identify:

- Current authenticated user and permitted workspace/organization.
- Selected dataset identity, version, raw/cleaned state and original/analyzed row counts.
- Filters, date range, grouping and timezone.
- Result origin: local calculation, AI interpretation, source-system metric or example.
- Output freshness, method, unavailable sections and assumptions.
- Capability availability and entitlement state.

These are proposed product requirements, not new database columns or invented API responses. Map them to existing state before defining technical storage changes.

### 6.4 Responsive strategy

- **Desktop:** persistent domain rail; content centered on the task; optional evidence panel.
- **Tablet:** collapsible named rail; evidence as a drawer; deliberate toolbar overflow.
- **Phone:** accessible menu/sheet for all destinations; a small set of task actions; no obsolete tab IDs.
- Tables scroll inside their own region; the document itself must not overflow.
- Filters stack into a sheet or compact row; selected scope remains visible.
- Fixed controls respect safe areas and do not cover exports, charts or submit actions.
- A mobile empty/sign-in state does not satisfy loaded-workflow responsive acceptance.

---

## 7. Proposed design system

### 7.1 Preserve and consolidate existing foundations

Keep the SpaceForge Enterprise Intelligence Cloud direction and existing Singularity visual vocabulary. Use `src/index.css`, Tailwind semantic mappings, current UI controls and `src/components/spaceforge/` primitives as the starting point—not a second unrelated component library.

Source contains overlapping semantic, sidebar, legacy ocean and Singularity tokens (`index.css:10–87,125–202`; `tailwind.config.ts`). Consolidation should remove contradictory roles while preserving light/dark behavior and accessible contrast. This document does not choose new brand colors or alter current tokens.

### 7.2 Principles

1. **Evidence before spectacle.** Data, provenance and primary tasks have first visual priority.
2. **One surface hierarchy.** Canvas, section, repeated item, dialog and tool frame have distinct purposes.
3. **Controlled space imagery.** Cinematic backgrounds belong primarily to public storytelling; product charts/tables need stable, quiet surfaces.
4. **Explicit state design.** Loading, empty, unavailable, failed, partial, stale, sample, locked and success are not interchangeable.
5. **Semantic color.** Active navigation, actions, status and chart series use tokens; warning/error colors are not decorative.
6. **Readable typography.** Sans-serif hierarchy; monospaced numeric/tabular measures; no truncation of essential labels.
7. **Accessible motion.** Honor reduced motion; pause decorative work when offscreen/hidden; never animate task-critical content continually.
8. **Consistent interaction.** Familiar icon controls have accessible names, tooltips and keyboard focus; reuse existing Button/Select/Dialog primitives.
9. **No nested decorative cards.** Full-width sections and unframed tools; cards only for repeated items, dialogs and genuine framed tools.
10. **Truthful empty states.** Say whether data is missing, access is missing or capability is not implemented.

### 7.3 Component contracts

| Component family | Required behavior |
|---|---|
| Shell/navigation | Active destination, available destinations, keyboard names, mobile equivalent, stable context |
| Page header | One title, current scope, primary task and noncompeting secondary actions |
| State view | Distinct reason, recovery action when possible, no fake charts |
| Metric | Value, unit, period, method/source, sample scope, missing-value handling |
| Chart/table | Accessible title, units, legends, explicit no-data state, inspectable underlying values |
| AI response | Evidence links, assumptions, generated label, retry/error/partial behavior |
| Decision item | Issue, impact, evidence, recommended action, uncertainty; execution only if real |
| Export/share | Included scope, sensitivity, access/expiry and confirmation after actual success |
| Form | Named fields, validation, pending/disabled state, field/global error and focus recovery |

### 7.4 Accessibility gates

Target WCAG 2.2 AA: text contrast at least **4.5:1** for normal text and **3:1** for large text; non-text interactive contrast at least **3:1** where applicable. Use **44 × 44 CSS px** as the product touch-target goal; document exceptions. Dialogs trap/restore focus and close appropriately; icon-only controls have names; charts provide equivalent values. Confirm behavior with keyboard, screen-reader checks and automated scans—not CSS inspection alone.

---

## 8. Validation strategy and module acceptance criteria

### 8.1 Existing validation gaps

Root `package.json` has dev/build/preview scripts but no test, lint or dedicated typecheck gate. `tsconfig.app.json` relaxes strictness and several diagnostics. Root lockfiles need one documented canonical install path. No conventional test/spec files or CI workflow were found by discovery. An absence finding is limited to inspected patterns and repository scope; it does not establish that no external CI exists.

### 8.2 Mandatory validation layers

| Layer | Required coverage | Release evidence |
|---|---|---|
| Static | Type safety, lint, module imports, destination registry, dead-code/dependency checks | Automated pipeline logs; no unresolved blocking errors |
| Numerical | Deterministic reference fixtures, null/empty/infinite/constant/mixed inputs | Documented estimators and tolerances; zero unexplained nonfinite values |
| Functional | Upload → preview → clean → analyze → decide → report → save/readback | Real-user authenticated run with known input and UI readback |
| Contract | Success/partial/failure; 400/401/403/402/429/500; malformed input; cursor ties | Assertions for wire status, parsed domain state and UI recovery |
| Security | Identity signatures/claims, ownership, roles, tenant boundaries, sharing, connector SSRF | Positive and negative account/workspace tests in controlled environment |
| Accessibility | Keyboard, screen reader, focus, contrast, target sizes, charts | Automated plus manual findings with critical issues resolved |
| Responsive | 360/390/768/1280/1440px; loaded/empty/error; zoom/text expansion | Screenshots and interaction assertions across selected matrix |
| Performance | Parsing, profiling, navigation, chart rendering, memory and AI call counts | Reproducible benchmark on named reference hardware/network |
| Regression | Existing auth, subscriptions, credits, connectors, export and route behavior | Frozen fixtures and approved baseline comparison |

Suggested numerical tolerance: **1e-6 before display rounding**, adjusted only with documented method/reference differences. Proposed interaction goal: **p95 under 100 ms**, with profiling work not creating main-thread tasks over **50 ms**. Benchmark **10k, 100k and 300k rows × 20 columns**; proposed peak-memory budget **500 MB** on documented reference hardware. These are future targets, not measured results.

### 8.3 Per-module acceptance

| Module | Minimum acceptance criteria |
|---|---|
| Auth/account | Existing providers preserved; successful sign-in/sign-out tested; no tour over unauthorized state; failed profile sync visible; no prior-user local-data leakage. Hosted settings must be read before certification. |
| Data ingestion | CSV/XLSX/JSON fixtures parse predictably; invalid/oversized input fails safely; original/analyzed row counts disclosed; save acknowledged only after persistence/readback. |
| Cleaning/state | Cleaned version survives approved continuity path; Data Agent, Analytics, Feed and report agree on version; switching dataset updates all consuming screens. |
| Statistics | Reference values for every exported routine; null/empty/infinity cases; valid outlier denominator; no hardcoded time-series conclusions. |
| Analytics navigation | All ten registered modules open; invalid route is recoverable; every mobile destination maps correctly; filters visibly affect results. |
| Forecasting | Dates sorted; frequency/insufficient history handled; rolling-origin evaluation against naive baseline; published MAE/RMSE and interval coverage for calibrated claims. |
| ML tools | Real executable estimator/artifact, preprocessing fitted on training split only, reproducible seeds/holdout metrics; otherwise explicitly illustrative and excluded from validated results. |
| AI/mode choice | Preference honored or explicitly unavailable per call path; no unauthorized model override; fallback and actual credit cost validated; no AI spend triggered unintentionally by navigation/upload. |
| Decision Fabric/Feed | Real/example/error separated; each live decision links evidence and analyzed scope; delivery buttons never claim unsupported actions; failed generation does not impersonate real advice. |
| Dashboards | Fields/filter/calculation/layout work; save reloads same document; user/workspace ownership tests pass; export uses current scope and readable values. |
| Reports | Partial upstream failures visible; any relevant data change invalidates freshness; 1/10/100-page exports checked; Unicode/long tables handled; truncation disclosed. |
| Scheduled reports | No delivery claim without provider acceptance; durable execution with browser closed; retries/idempotency/timezone/DST tests. Until then classify as placeholder. |
| Live Connectors | Per-source real-account connection, test, sync, disconnect and error/retry flow; secrets not exposed; ownership and outbound resource limits pass. |
| Event ingest/query/details | Identity and org/source membership enforced; idempotency/dedup behavior documented; equal-timestamp cursor test has no omissions/duplicates; accepted fields retained or explicitly rejected. |
| Event stats | Proxies labeled; unavailable metrics null/not invented; measured latency/quality have defined denominators/windows. |
| Event placeholders | No claim of operational readiness until implemented and tested; unsupported controls removed/disabled truthfully. |
| Sharing | Owner token cryptographically verified; password/expiry/revoke/readback tests; listing opt-in; protected/revoked outputs not exposed by discovery. |
| Latest snapshots | Exact latest-only key documented; concurrent saves yield one correct snapshot; insertion failure cannot destroy the prior accepted version. |
| Future domains | Discovery and domain contract approved first; no acceptance based solely on a new route, graph decoration or placeholder. |

### 8.4 Complete flow required for later certification

```text
Existing sign-in
  → select permitted workspace
  → upload known dataset
  → preview and confirm scope
  → clean/version data
  → validate local statistics
  → explicitly request AI interpretation
  → inspect recommendation evidence
  → author/export/share output
  → reload and verify persisted state/access
```

A second flow must cover a real connector, event ingestion, scoped exploration, details and stable pagination. Run negative authorization checks with separate permitted test accounts/workspaces. Do not write sample events or trigger real delivery against production merely to satisfy a test.

---

## 9. Phased implementation roadmap

**All phases below are recommendations awaiting approval.** Dependencies matter more than visual ambition. No delivery duration is promised without effort estimation.

| Phase | Scope | Explicit boundary | Exit criteria |
|---|---|---|---|
| 0.1 — This audit | Inventory, forensic findings, target IA, design/validation/roadmap | Documentation only | Single report delivered; uncertainty and placeholders recorded |
| 0.2 — Baseline and risk approval | Confirm real runtime paths; effective permission review; dataset/AI/privacy contract map; test environment and metrics baseline | No incidental new product features | Signed-off evidence ledger and ranked risk backlog; test accounts/environment available |
| 1 — Frontend continuity | Navigation registry, mobile mapping/menu, truthful capability states, tour scope, consistent errors/provenance | Preserve auth, business rules, API responses, costs and legacy routes | Existing destinations work on phone/desktop; no silent blanks or fake-success states |
| 2 — Shell and design consolidation | One product shell using existing primitives; token cleanup; quiet data surfaces; shared headers/state patterns | No backend feature invention or dropped tools | Approved task flows, contrast/keyboard checks, no loaded-state overflow |
| 3 — Domain/state integration | Explicit dataset/version/context ownership; canonical analytics/decision/report entry points | Storage/API changes require separate design approval | All views consume the same declared scope; freshness and persistence tests pass |
| 4 — Approved security/reliability work | Identity verification, org ownership, privileged job/connector boundaries, API error semantics, atomic snapshots | Separate reviewed integration/backend scope | Negative authorization and contract tests pass; effective deployed settings verified |
| 5 — Analytical truthfulness | Numerical fixes, evidence provenance, authentic model/forecast validation, partial report handling | Simulated metrics never promoted as measured | Reference fixtures, reproducible evaluation and calibrated claims |
| 6 — Missing domain discovery | Incident Intelligence, Markdown-as-Logic, Entity Graph and Production Intelligence | No page creation before contract discovery | Approved job-to-be-done, data ownership, execution/persistence and acceptance plan |
| 7 — Controlled release | Regression, accessibility, loaded responsive/performance, real connector and authenticated workflows | No release certification from source-only checks | Module gates met; known exceptions signed off; rollback/support plan documented |

### Priority backlog

**P0:** sharing identity verification risk; caller-selected event organization; privileged scheduler/connector boundaries; remove validated-ML/delivery claims for simulations.

**P1:** mobile navigation correctness; real dataset/version continuity; truthful privacy/sampling/availability; contract failures; atomic latest snapshot behavior; numerical edge cases.

**P2:** unified shell and duplicate-entry consolidation; accessible collapsed navigation/search; theme/token cleanup; report/export completeness; performance instrumentation.

Severity is a prioritization recommendation based on source implications, not proof of deployed exploitability.

### Definition of done for the redesign

- Existing functionality and valid URLs are preserved or migrated through approved redirects.
- Every enabled destination works on desktop/mobile and has a recovery path.
- Real, sampled, simulated, unavailable, partial and failed states cannot be confused.
- All live analyses declare dataset/version/filter scope and evidence.
- Authenticated end-to-end and ownership/tenant negative tests pass.
- Numerical outputs match documented reference fixtures.
- Accessible controls, contrast, keyboard navigation and reduced motion pass review.
- No critical unresolved runtime/security findings remain without a signed, time-bounded exception.
- Performance and AI spend are measured against a recorded baseline; no unapproved automatic analysis introduced.
- Placeholder/future domains are not counted as delivered functionality.

---

## 10. Final recommendation and approval checkpoint

**Current state:** a substantial but fragmented product with working source foundations, partial integrations, placeholder Event screens, simulated analytical paths, and insufficient certification evidence.

**Proposed direction:** one Enterprise Intelligence Cloud workspace connecting Data Intelligence, Analytics, Decision Fabric, dashboards/reports and Event Engine through common context and evidence. Treat AI as a contextual layer. Keep Incident Intelligence, Markdown-as-Logic, Entity Graph and Production Intelligence explicitly future until their actual contracts are discovered.

**Most important next step:** approve the findings and Phase 0.2/Phase 1 scope before visual redesign or integration changes. A more polished galaxy background cannot resolve identity, analytical authenticity, state continuity or nonworking navigation.

**STOP:** the audit and consolidated documentation are complete. No application redesign has been implemented. Approval is required before beginning the proposed redesign; backend/security/data changes require their own explicit approved scope.
