# SpaceForge Next — Phase 1
## Feature Disposition Matrix

**Date:** 20 October 2026
**Status:** Recommendations only. No feature, route, or sidebar item is removed in this phase.
**Dispositions:** KEEP · CONSOLIDATE · MOVE TO ADVANCED TOOLS · MAKE CONTEXTUAL · FIX · DEFER · DEPRECATE

> Classification statuses (Implemented/Partial/UI-only/Mock/Planned/Deprecated) are taken from the Phase 0.1/0.2 audits. "Frequency of use" is marked *(no data)* where no analytics exist — we do not invent usage figures.

---

## 1. Core workflow — Data Agent (`/data-agent`)

Current: **26 navigation entries in 5 groups** (`src/pages/DataAgent.tsx:72–125`; the adjacent "4 groups, 14 modules" comment is stale).

| Capability | Status (audit) | User problem | Core journey? | Disposition | Rationale / risk |
|---|---|---|---|---|---|
| Upload (CSV/XLSX/JSON/PDF parse) | Implemented, unverified | Get data in | Yes — step 1 | **KEEP, FIX** | Fix: truthful save acknowledgment, original-vs-analyzed row counts (ledger §2). |
| Sample datasets | Implemented, unverified | Evaluate before uploading | Yes — entry | **KEEP** | Primary onboarding path per product memory. |
| Live Connectors | Implemented, unverified | Sync from Sheets/DB/Shopify/S3/REST | No — advanced | **MOVE TO ADVANCED TOOLS** | Real but unverified per-connector; keep direct access, off default path. |
| Preview / cleaning | Partially implemented | Understand & fix data | Yes — step 2 | **KEEP, FIX** | Fix: `cleanedData: []` truthiness bug can erase working scope; cleaned version must persist and propagate (UX-04, R-A03). |
| Statistics (`analyze`) | Partially implemented | Profile the data | Yes — step 3 | **KEEP, FIX** | Fix: date-growth placeholders, 110% outlier rate, row-order splits (ledger §3, R-A05). |
| Chat with Data | Implemented, unverified | Ask questions | Yes — step 3 | **KEEP** | Becomes the primary AI entry under the new query contract. |
| NLP Engine | Implemented, unverified | Ask questions, structured answers | Duplicate of Chat | **CONSOLIDATE** | Merges into Chat with Data; one question-answering entry point. Compare implementations before merging. |
| AI Scientist | Implemented, unverified | Advanced multi-step analysis | No | **MOVE TO ADVANCED TOOLS** | Power-user tool; retain. |
| Hypothesis testing | Implemented, unverified | Statistical tests | No | **MOVE TO ADVANCED TOOLS** | Retain under advanced/statistics. |
| Predict | Implemented, unverified | Forecasts | Partial overlap with Forecast | **CONSOLIDATE** | One forecasting entry (with Forecast Chat + Analytics forecasting). Compare before merging. |
| Forecast Chat | Implemented, unverified | Conversational forecasting | No | **CONSOLIDATE** | As above. |
| Anomaly Watch | Implemented, unverified | Spot outliers | Overlaps Analytics anomalies | **CONSOLIDATE** | One anomaly capability; Analytics Hub module is the canonical surface. |
| Decision Intel (panel) | Partially implemented | What should I do? | Yes — step 4 | **CONSOLIDATE** | Canonical surface = Decision Feed/Analytics Decisions; panel becomes contextual from findings. |
| Full Narrative | Implemented, unverified | Executive summary | Overlaps CEO brief | **CONSOLIDATE** | One narrative/briefing capability. |
| Indian Intel: Churn, Inventory, Revenue, Segments, Sales (5) | Implemented, unverified | Domain-specific SMB analysis | No | **MOVE TO ADVANCED TOOLS** | Keep as one grouped "Indian Business Intelligence" section; five entries → one group. |
| Master Dashboard | Implemented, unverified | Auto dashboard | Overlaps Dashboards | **CONSOLIDATE** | One dashboard destination. |
| Power BI-style builder | Implemented, unverified | Custom dashboards | No — authoring | **CONSOLIDATE** | Same destination as `/dashboards` builder; do not delete either implementation before comparison. |
| KPI Cards | Implemented, unverified | Quick KPIs | Overlaps Analytics KPIs | **CONSOLIDATE** | Analytics Hub KPI module is canonical. |
| Charts (`visualize`) | Implemented, unverified | Custom charts | No | **MOVE TO ADVANCED TOOLS** | Retain as charting tool inside dashboard authoring or advanced group. |
| Stakeholder Report | Partially implemented | Executive report | Yes — step 5 | **CONSOLIDATE, FIX** | One report capability; fix partial-failure presentation (R-C04). |
| Full Report | Partially implemented | Detailed report | Duplicate of above | **CONSOLIDATE** | Merge into one report flow. |
| History | Implemented, unverified | Past AI runs | Supporting | **MAKE CONTEXTUAL** | Accessible from AI surfaces, not a primary destination. |
| System Status | Implemented, unverified | Diagnostics | Supporting | **MAKE CONTEXTUAL** | Move to settings/footer-level diagnostics. |

**Result:** 26 entries → **7 core** (Upload, Connectors*, Preview, Statistics, Chat, Decisions, Report) + grouped advanced sections. *Connectors visible but not on the default path.

## 2. Analytics Hub (`/analytics/:module`)

Current: 10 modules (`AnalyticsShell.tsx:36–47`).

| Module | Status | Disposition | Rationale |
|---|---|---|---|
| Business Health (overview) | Implemented, unverified | **KEEP** | Landing view; fix invalid-route silent fallback (UX-10). |
| KPI Intelligence | Implemented, unverified | **KEEP** | Canonical KPI surface. |
| Auto Insights | Implemented, unverified | **KEEP, FIX** | Must follow new AI query contract (provenance, concision). |
| Trends & Time | Partially implemented | **KEEP, FIX** | Fix date-growth placeholder outputs. |
| Forecasting | Partially implemented | **KEEP, FIX** | Fix uncalibrated intervals/default confidence; becomes the single forecast surface. |
| Anomalies | Partially implemented | **KEEP** | Canonical anomaly surface (absorbs Anomaly Watch). |
| Segments | Partially implemented | **MOVE TO ADVANCED TOOLS** | Not core; retain. |
| Comparison | Partially implemented | **MOVE TO ADVANCED TOOLS** | Multi-dataset is an advanced workflow. |
| Decisions (recommendations) | Partially implemented | **KEEP** | Canonical decisions surface (absorbs Decision Intel panel). |
| Executive Brief + Auto Narrative | Implemented, unverified | **MOVE TO ADVANCED TOOLS** | Absorbs Full Narrative; one briefing tool. |

**Result:** 10 modules → **6 core** (Health, KPIs, Insights, Trends, Forecast, Anomalies, Decisions = 7 visible) with Segments/Comparison/Brief under "Advanced".

## 3. Decision Feed (`/decisions`)

| Capability | Status | Disposition | Rationale |
|---|---|---|---|
| Decision Feed | Partially implemented | **KEEP, FIX** | Fix: example fallback must never appear under connected-data labeling (UX-07); provenance labels required. |
| Share link/image for decisions | Partially implemented | **KEEP, FIX** | Fix floating-button overlap on mobile; snapshot scope disclosure. |
| WhatsApp/Slack delivery | UI only ("coming soon") | **DEFER** | No delivery backend; label truthfully or hide. |

## 4. Dashboards & reports

| Capability | Status | Disposition | Rationale |
|---|---|---|---|
| Dashboard authoring (`/dashboards`) | Implemented, unverified | **KEEP, FIX** | Fix: zero-bound filter defect, hydration race, stale "Opened" state (R-C01–C03). |
| Dashboard sharing | Partially implemented | **FIX** | Missing create action, token mismatch, SEC-01 identity verification — security scope, separate approval. |
| PDF/PNG/CSV export | Implemented, unverified | **KEEP, FIX** | Disclose truncation; truthful failure states. |
| Report generation (5-analysis + synthesis) | Partially implemented | **FIX** | Partial upstream failure must be visible (R-C04). |
| Scheduled report delivery | **Mock/placeholder (dormant)** | **DEPRECATE** | Timeout fabricates "sent"; no mounted consumer. Recommend removing the dormant panel or labeling it non-functional. |
| ReportForge / AutoReportEngine | Partial, dormant | **DEFER** | No mounted consumers; decide ownership of report generation before investing. |

## 5. Live Connectors & scheduling

| Capability | Status | Disposition | Rationale |
|---|---|---|---|
| Connector connect/test/sync (14 sources) | Implemented, unverified | **KEEP, FIX** | Verified encryption/ownership in source; per-connector real-account verification (R-CON01) required before claims. |
| Connector scheduling | Partially implemented | **FIX** | Durable worker linkage unverified; SEC-03 caller gate — security scope. |
| Webhook receiver | Partially implemented | **FIX** | Signature/replay checks missing (SEC-10) — security scope. |

## 6. Event Engine (`/app/events/*`)

| Capability | Status | Disposition | Rationale |
|---|---|---|---|
| Event dashboard | Partially implemented | **KEEP, FIX** | Label proxy/null metrics truthfully. |
| Event ingestion + Explorer + Details | Partially implemented | **KEEP, FIX** | SEC-02 org authorization, compound cursor defect (R-D02). |
| Event Sources | **UI only** | **FIX** | Static catalog; either wire to real onboarding or label as catalog. |
| Event Monitoring / Search / Analytics / Settings | **Mock/placeholder** | **DEFER** | Fixed StateViews; do not present as unlockable. Recommend explicit "Planned" labels until implemented. |
| Incident Intelligence, Entity Graph, Markdown-as-Logic, Production Intelligence | **Planned** | **DEFER** | No implementation; require discovery phase before any page creation. |

## 7. AI interaction layer

| Capability | Status | Disposition | Rationale |
|---|---|---|---|
| SpaceAgent widget | Implemented, unverified | **KEEP** | Global assistant; must follow new query contract. |
| Model/reasoning mode selector | Partially implemented | **FIX** | Mode not honored on all call paths (api.ts direct calls bypass injection); fix or scope claims. |
| AI response cache / stats-first | Implemented, unverified | **KEEP** | Cost-control pattern; extend consistently. |
| Simulated ML training/clustering/tuning | **Mock/placeholder** | **DEPRECATE (as presented)** | Prompts request simulated metrics; either implement real estimation or label outputs illustrative. Never present as measured. |
| Credit system / FeatureGate | Implemented, unverified | **KEEP** | Preserve billing behavior exactly; no changes in Phase 1/2 without approval. |

## 8. Platform & account

| Capability | Status | Disposition | Rationale |
|---|---|---|---|
| Firebase auth + profile sync | Implemented, unverified | **KEEP, FIX** | Silent sync failure must become visible (UX-11). |
| Onboarding tour | Partially implemented | **FIX** | Tour must not appear over auth (UX-06). |
| Local dataset library | Partially implemented | **FIX** | User-scoped keys (SEC-08), quota failure visibility, original row count retention. |
| Latest-only feature history | Partially implemented | **FIX** | Atomic replace (delete-then-insert can lose snapshot). |
| Collaboration / Team Hub | Partially implemented | **DEFER** | Not core journey; coherent workspace roles are a prerequisite. |
| Shared dashboards / leaderboard | Partially implemented | **KEEP, FIX** | SEC-01/SEC-09 identity + listing consent — security scope. |

## 9. Marketing / public site

All public routes (`/`, `/platform`, feature pages, `/pricing`, `/founder`, blogs, `/docs`, `/use-cases`, `/compare`, `/persona-reports`, `/cognitive`) → **KEEP**. Recent SEO/entity work is current. `/cognitive` (CognitiveLanding) overlaps `/platform` messaging → **CONSOLIDATE** candidate (redirect, not deletion) pending owner decision.

## 10. Summary counts

| Disposition | Count (approx., capability level) |
|---|---|
| KEEP (incl. KEEP+FIX) | 18 |
| CONSOLIDATE | 11 |
| MOVE TO ADVANCED TOOLS | 8 |
| MAKE CONTEXTUAL | 2 |
| FIX (standalone) | 12 |
| DEFER | 8 |
| DEPRECATE | 2 (scheduled-report mock, simulated-ML-as-real) |

**Scope reduction calculation:** visible decision points drop from ~46 (26 Data Agent + 10 Analytics + Feed + Dashboards + 8 Event routes) to ~20 (5 primary domains; 7 core Data Agent entries; 7 core Analytics modules; advanced groups collapsed). **≈ 57% reduction in visible workflow complexity** with zero feature deletions in this phase. All CONSOLIDATE items require implementation comparison before any merge (per audit §4.2).

## 11. Additional findings from Phase 1 investigation (20 Oct 2026)

Verified during this phase, feeding the dispositions above:

- **Decision Feed "Act" button** only shows a success toast; no backend action is queued (`DecisionFeed.tsx:128–138`). "Refreshed continuously" copy is unsupported by the mount-only storage read (`:90–100,165–166`). → Reinforces FIX disposition; add "truthful action states" to FR-6.
- **Team Hub** invitations/roles/comments mutate component state only; "Invitation sent" is a toast (`TeamCollaborationHub.tsx:78–160`). The separate `useCollaboration` realtime hook is a different, real implementation. → Team Hub downgraded to **UI only**; DEFER stands.
- **Admin entitlement** is a frontend email allowlist granting 999,999 credits and bypassing server deduction (`adminConfig.ts`, `useCredits.tsx:14–27`). → Noted as a testing backdoor, not tenant RBAC; flag for security scope.
- **razorpay-payment** action endpoint reads caller-supplied `action,userId` without verified Firebase identity (`razorpay-payment/index.ts:28–55`). → Added to security scope (joins SEC list).
- **Live Connectors adapters are real code** (Sheets CSV export, Postgres/MySQL clients, S3 SigV4, Tally XML, Zoho OAuth, Vyapar/Busy exports) but runtime-unverified; Google Sheets is CSV-export, not full OAuth. → KEEP+FIX stands; per-connector verification (R-CON01) required before marketing claims.
- **Report Forge** has no confirmed mounted caller; PersonaReports is a static catalogue, not a report viewer. → DEFER stands for ReportForge/AutoReportEngine.
