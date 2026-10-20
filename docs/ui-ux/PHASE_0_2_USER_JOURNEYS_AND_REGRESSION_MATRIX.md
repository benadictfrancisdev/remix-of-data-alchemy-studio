# SpaceForge Next — Phase 0.2
## User Journeys and Regression Matrix

**Audit date:** 20 October 2026  
**Scope:** Actual source contracts plus safe localhost observations; not full authenticated certification.  
**Evidence:** Source references below; executed commands and blocking boundaries in [baseline](PHASE_0_2_BASELINE_AND_RISK_ASSESSMENT.md). Future tests are explicitly unexecuted.

## Journey A — Data analysis

**Actual path:** `/data-agent` → existing Firebase gate → Upload/sample/Live Connector → parser/sample → remote dataset save (file path) → `onDataLoaded` → Preview → manual preparation/analysis → results.

| Step | Dependencies / source | State/failure boundary | Current validation |
|---|---|---|---|
| Enter | `DataAgent.tsx:185–214`; `useAuth.tsx:70–104` | Signed-out redirect to auth; active tour may survive redirect | B reproduced desktop/mobile redirect/tour; no successful auth. |
| Upload/parse | `DataUpload.tsx:92–183,195–216`; `streamingParser.ts:40–57,191–198` | Formats/sample methods differ; single-file500MB guard not equivalent multi-file proof | S only; upload not run because remote persistence is part of flow. |
| Persist/activate | `save-dataset/index.ts:27–77`; `DataAgent.tsx:204–214`; `datasetLibrary.ts:71–105` | Remote success precedes active handoff; original row count may be lost in local record; quota writes silent | Local fixture Analytics read only, not upload/save acceptance. |
| Preview/clean | `DataPreview.tsx:127–142`; `data-agent/index.ts:1040–1050`; `DataAgent.tsx:273–310` | `cleanedData: []` accepted truthily; selecting cleaned mode can erase working result scope; no durable version | S + L truthiness, exact AI response/run U. |
| Analyze/inspect | `services/api.ts:89–135`; `statisticsEngine.ts:331–509`; registered panels | Mixed summaries/sample rows; origin/filter/method labeling varies; manual AI cost not verified | L simple statistics and date/outlier counterexamples; no paid analysis. |

**Missing/inconsistent:** raw/cleaned version contract; full-stream CSV profile handoff; original/analyzed count continuity; account-scoped storage; consistent no-data recovery after cleaning. **Complete journey: not verified.**

## Journey B — Decision

**Actual path:** active local library → legacy mirror → `/decisions` local heuristic findings/demo fallback; alternatively Analytics recommendations panel → explicit AI generation → evidence/share controls.

| Step | Dependencies / source | State/failure boundary | Current validation |
|---|---|---|---|
| Select data | `datasetLibrary.ts:52–68,103–105`; `DecisionFeed.tsx:90–100` | Feed reads mirror once; no shared immutable cleaned/version context | Source only; local fixture did not certify Feed data path. |
| Generate/retrieve | `DecisionFeed.tsx:102–113`; `decisionGenerator.ts:66–110,503`; `AnalyticsShell.tsx:187–192` | Row-half heuristics, example fallback on exception; recommendations `autoRun=false` | B labeled examples on empty Feed; no real AI execution. |
| Inspect evidence/recommendation | Decision Feed cards/DecisionIntelligence | No proven calibrated confidence or causal/action ownership lifecycle | Evidence controls not exercised on real data. |
| Share/action | `ShareLinkButton.tsx`; `buildShareSnapshot.ts`; `DecisionFeed.tsx:193–194` | Snapshot/access pipeline needs validation; WhatsApp coming-soon does not send | No share/delivery triggered; no unsupported success inferred. |

**False-success risk:** sample fallback plus connected-data heading can mislabel advice. **Complete journey: not verified.**

## Journey C — Dashboard and report

**Actual path:** `/dashboards` → remote metadata picker → lazy raw-row hydration → chart/field/filter/layout authoring → saved dashboard document → Open dataset reference → export/share; Data Agent report generation is a separate path.

| Step | Dependencies / source | State/failure boundary | Current validation |
|---|---|---|---|
| Select data | `Dashboards.tsx:84–130` | First50 metadata entries; stale hydration can override latest selection | B empty picker/canvas only; remote reads not certified. |
| Author/filter | `Dashboards.tsx:158–177`; builder `types.ts:22–65`; `DashboardCanvas.tsx:30–65` | Zero min/max ignored; responsive reflow may overwrite desktop layout | Source-inferred; no authored fixture/save. |
| Save/reopen | `Dashboards.tsx:220–277` | Missing dataset reference may keep previous rows while announcing Opened; unsaved document replacement | No remote write/readback. |
| Export | `Dashboards.tsx:280–308`; `usePdfExport.tsx:512` | Raster PDF, filtered-row CSV, no uniform pending/failure state, truncation paths | No output generated; legibility/pages/Unicode U. |
| Share | `Dashboards.tsx:310–347`; `share-dashboard/index.ts:122,201–236`; `SharedDashboard.tsx:18–32,80–115` | Missing create action/nested token; field-well snapshot incompatible viewer; fallback direct write | Induced blocked-share failure state observed only; no live create/view/revoke. |
| Report | `ReportGenerator.tsx:202–285`; `StakeholderReport.tsx:118–143` | Five requests + synthesis; weak freshness fingerprint; fulfilled domain failure can appear complete | No paid report or history write. |
| Scheduled delivery | `ScheduledReportsPanel.tsx:225–237` | Dormant browser-local timeout announces sent; no demonstrated delivery worker | No mounted consumer found; **not part of a verified reachable journey**. |

**Complete journey: not verified.** Auth, direct-read identity, output scope and reliable API semantics are dependencies, not incidental visual changes.

## Journey D — Events (user-requested definition)

**Actual path:** authenticate → `/app/events` scoped stats/bootstrap → `/app/events/explorer` filters/query → details link → Load more cursor. Live Connector sync is a separate dataset pipeline, not Event source onboarding.

| Step | Dependencies / source | State/failure boundary | Current validation |
|---|---|---|---|
| Authenticate/scope | `events-stats/index.ts:16–43`; bootstrap migration `20260718073431_b6aa127d-a710-4cda-83ab-f120221d7404.sql:400–431` | Nominal stats read can create owned workspace; no explicit selected-membership workspace | Calls blocked to prevent mutation; B sign-in-required state. |
| Query scope | `events-query/index.ts:35–54`; `EventsExplorer.tsx:22–35` | Caller-supplied org with privileged read and no visible membership check | SEC-02 static omission, not an exploitation test. |
| Inspect/open details | `EventsExplorer.tsx:89–94`; `EventDetails.tsx:13–20` | Direct database identity differs from Firebase function path; ID-only cache | B signed-out details state; actual permitted record unavailable. |
| Paginate | `events-query/index.ts:65–79` | Timestamp+ID ordering but timestamp-only continuation; same-time records can be omitted | S algorithm defect; isolated equal-timestamp fixture required. |
| Source onboarding | `EventSources.tsx:5–42`; `live-connectors/index.ts:603–632` | Static catalog; connectors write datasets, not proven source/event bridge | B static sources; no production ingestion. |

**Complete journey: not verified.** Generate sample events is a real write, remains visible signed out, and was deliberately not clicked. Monitoring/Search/Analytics/Settings are fixed placeholders, not post-ingestion implementations.

## Journey E — Account and workspace (user-requested definition)

**Actual path:** Firebase sign-in → map user → async profile sync → permitted context varies by domain → data access → Firebase sign-out. No unified selected-workspace context has been proven.

| Step | Dependencies / source | State/failure boundary | Current validation |
|---|---|---|---|
| Authenticate | `useAuth.tsx:70–104`; Auth UI | Hosted provider settings/session refresh are unknown | B form required validation only; no credential entry or account creation. |
| Establish context | `useAuth.tsx:43–65`; bootstrap migration `:400–431` | Silent sync failure; bootstrap selects owned tenant/earliest org, not selected membership | Source inspected; backend bootstrap not invoked. |
| Access local/remote data | `datasetLibrary.ts:15–105`; `edgeFunctions.ts:20–39`; `EventDetails.tsx:13–20` | Fixed local keys; direct reads have different identity path | L local fixture readable signed out; not cross-user proof. Hosted permissions U. |
| Sign out/isolate | `useAuth.tsx:108–110`; Query client `App.tsx:69–77` | Firebase-only sign-out; no shown local library/cache account cleanup | Account switch/sign-out journey not exercised. SEC-08 retained. |

**Complete journey: not verified.** Managed Cloud auth cannot substitute for the app's Firebase session in this certification. No current credentials used, requested or minted.

## UX baseline — observed, not conformance certification

| State / viewport | Current observation | Boundary |
|---|---|---|
| Homepage desktop/mobile | Planet/galaxy, DOM copy and CTAs render; mobile headline wraps; no document overflow | Performance/parallax/reduced-motion not comprehensively tested. |
| Auth direct vs redirected | Direct auth clear; Data Agent redirect leaves onboarding modal blocking sign-in | Reproduced fresh context desktop and phone. |
| Analytics empty/unavailable | Shared no-dataset state; invalid module hidden by it when no data | Empty state does not prove loaded behavior. |
| Analytics loaded | Synthetic3 rows read; overview/KPI modules render; invalid URL falls back to Business Health | Header under fixed Navbar on desktop; mobile floating Share covers module rail; no AI run. |
| Events empty/mobile | Sign-in-required; Refresh/Generate sample events still visible; no phone destination menu | Sidebar computed none/zero; no loaded event pagination. |
| Builder empty/mobile | Toolbar wraps; floating image Share overlaps Open/action area; no document overflow | Chart authoring/data reflow/export not certified. |
| Error state | Shared output shows Share unavailable after intentionally blocked request | Induced transport failure, not deployment diagnosis. |
| Keyboard/accessibility | Collapsed8 event links have no visible text/aria-label/title; palette remains after Escape | No screen-reader/contrast automation; focus trap/restoration not certified. |
| Placeholder screens | Source catalog and fixed Monitoring/Search/Analytics/Settings | Messaging implies unlock after ingestion despite no implementation. |

## Regression matrix — required next checks (not executed unless marked)

All future backend tests require an isolated, approved environment; never customer delivery/payment/production ingestion. Existing working contracts, routes, entitlements and source systems must remain unchanged without specific approval.

| ID / journey | Fixture and invariant | Execution status | Approval/dependency |
|---|---|---|---|
| R-A01 | CSV/XLSX/JSON/PDF known rows; correct schema/count/sample, invalid/oversized failures | **Not executed** | Controlled remote save or explicit test interception; no provider writes. |
| R-A02 | Failed save prevents false loaded success; quota failure recoverable | **Not executed** | Storage/failure fixture design. |
| R-A03 | Cleaning empty/malformed/partial response never loses active rows; cleaned version readback | **Not executed**; empty-array truthiness L only | Separate cleaning client/server scope; no paid fixture call. |
| R-A04 | Reference mean(x)=2, sum(y)=12, Pearson=1 | **Executed: pass for3-row probe only** | Local browser-imported current statisticsEngine. |
| R-A05 | Growth10→20→40 derives meaningful temporal output; outlier affected-row denominator ≤100% if defined as row rate | **Counterexamples executed:** stable/empty growth, 110% existing rate | Clarify estimator/denominator before numerical fix/tests. |
| R-B01 | Live decision provenance differs from example/error; evidence matches selected version | **Not executed**; demo labels B observed | Dataset/result contract; no causal claims inferred. |
| R-B02 | Sharing serializes current scope; unsupported delivery cannot announce sent | **Not executed** | Separate share/security scope. |
| R-C01 | Switching dataset A→B ignores delayed A response | **Not executed** | Authoring fixture, request identity regression. |
| R-C02 | Numeric minimum0/maximum0 apply; save/reopen retains exact dataset/layout/filters | **Not executed** | Focused filter/readback scope. |
| R-C03 | Missing saved dataset shows recovery, never stale rows/Open success | **Not executed** | Controlled saved-document fixtures. |
| R-C04 | PNG/PDF/CSV current scope; long/Unicode data readable; clipboard/export failures truthful | **Not executed** | Export-only fixtures, inspect every generated page. |
| R-C05 | Share create action/nested response/viewer values correct; expiry/revoke/access enforce | **Not executed** | Isolated security/output contract approval. |
| R-D01 | User A cannot choose B org/source or read B event | **Not executed** | Separate authorization scope/two permitted users. |
| R-D02 | Equal timestamps across pages: all ordered(timestamp,id) records exactly once both directions | **Not executed** | Seeded isolated event fixtures; source bug only. |
| R-D03 | Explorer detail has same authenticated scope; cache cleared/keyed on switch | **Not executed** | Firebase identity bridge review. |
| R-E01 | Existing sign-in/sign-out/providers work; profile errors visible; no previous-user local data | **Not executed** | Isolated Firebase test context and hosted-settings read. |
| R-U01 | Every enabled phone Data Agent destination selects a mounted panel; disabled data gates remain | **Not executed** (source mismatch established) | Proposed first slice + local controlled fixture. |
| R-U02 | Phone Events seven destinations accessible/touch/keyboard; collapsed desktop names | **Not executed**; current sidebar/name defect B observed | Later shared-shell slice. |
| R-U03 | Tour not active over unauthorized page; invalid route recovers; palette Escape/focus | **Current failures reproduced**, fixes not implemented | Separate bounded UX slices. |
| R-U04 | 360/390/768/1280/1440 loaded/empty/error; contrast/focus/zoom/reduced motion | **Partial**:1280×1800,390×844 named states only | No complete responsive/accessibility certification. |
| R-AI01 | Mode applied per call path, fallback billed correctly; navigation/upload no unapproved AI | **Not executed**; blocked calls only | Bounded spend approval and contract fixtures. |
| R-CON01 | Each real connector connect/test/sync/disconnect/retry/full provider paging | **Not executed** | Approved source test accounts; no “all connectors working” assertion. |
| R-S01 | Schedule executes with browser closed; provider accepts; timezone/DST/idempotency/retry | **Not executed; report sender mocked/dormant** | Future delivery implementation, not visual scope. |

## Stop and dependency boundary

These are requirements for future certification, not new functionality or new API/storage fields. All five complete journeys remain unchecked in a real authenticated context. Approve one bounded implementation and its fixture strategy; retain security and analytical risks until independently verified.
