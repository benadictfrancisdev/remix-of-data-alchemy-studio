# SpaceForge Next — Phase 0.2
## Verified Baseline and Risk Assessment

**Prepared for:** Benadict Francis / SpaceForge
**Audit date:** 20 October 2026 (UTC)
**Disposition:** Read-only assessment; implementation approval pending.
**Baseline commit:** `4e75ec7` — “Combined audit sections to one”.
**Branch:** `edit/edt-5b1fbc85-779a-49fd-a686-94c425fa23cc`.

## 1. Executive assessment

Substantial source implementations remain, but the five complete user journeys are **not certified**. Current public/empty-state rendering and a limited local-fixture Analytics flow were exercised safely. Authentication, remote persistence, real connectors, AI output, billing, event pagination and ownership were not exercised. No redesign, dependency change, migration, deployment or production write was performed.

The best first implementation is **Data Agent mobile destination correctness**, not a global visual rewrite. Separate approval is needed for security, analytical correctness, dataset continuity and saved-output contract changes. The source-inferred empty-cleaning response, dashboard sharing mismatch and timestamp-only event cursor deserve earlier functional triage than cosmetic work.

### Evidence types

- **S:** inspected current source, with repository-relative file/line references. Source presence is not runtime proof.
- **B:** browser observation on localhost, dated 20 October 2026; requests capable of mutations/spending were blocked.
- **L:** executed local deterministic diagnostic, with synthetic data and no backend calls.
- **H:** historical Phase 0.1 observations; not reused as current validation.
- **U:** unverified runtime/deployment assumption or proposed future test.

Companion documents: [capability ledger](PHASE_0_2_CAPABILITY_EVIDENCE_LEDGER.md), [journeys/regression matrix](PHASE_0_2_USER_JOURNEYS_AND_REGRESSION_MATRIX.md), [initial scope proposal](PHASE_0_2_IMPLEMENTATION_SCOPE_PROPOSAL.md).

## 2. Actual repository state

Initial `git status --short` and `git status --porcelain=v1` emitted no changes. The branch and commit above came from read-only Git commands; no Git state-changing commands were used. Existing untracked/ignored runtime artifacts were not removed or reformatted.

| Area | Current evidence | Assessment |
|---|---|---|
| Frontend | `package.json:6–90` | React 18.3, Vite 5.4, TypeScript 5.9, Tailwind 3.4, Router 6.30; existing Firebase and Cloud client dependencies remain unchanged. |
| Scripts | `package.json:6–11` | `dev`, `build`, `build:dev`, `preview`; no root test, lint or typecheck script. |
| Lockfiles | root `bun.lock`, root `package-lock.json`, `remotion-trailer/bun.lock` | Multiple root install locks; no canonical install path established by this audit. No install performed. |
| TypeScript | `tsconfig.app.json:1–33`; `tsconfig.json:1–25`; `tsconfig.node.json:1–23` | App no-emit/bundler settings, relaxed app strictness; Vite-config project is stricter. No typecheck run. Installed `tsc` exists; `tsgo` was not present in `node_modules/.bin`. |
| Build | `vite.config.ts:7–29`; `postcss.config.js:1–6` | React SWC, dev tagging, alias/dedup, Tailwind/PostCSS. Public client configuration defaults exist; no private environment contents inspected. |
| Routing/providers | `src/App.tsx:69–155` | 41 route declarations including wildcard, lazy pages, Query/Theme/Router/Auth/Onboarding/Tooltip/toasts/error boundaries. No universal protected-route wrapper. |
| Bootstrap | `src/main.tsx:4–49` | Global function-auth patch and chunk-error reload recovery. |
| Hosting | `vercel.json:1–27` | SPA rewrites and cache headers are source configuration, not verified hosted deployment. |
| Discovery | `rg --files` excluding dependency/Git trees | 322 TSX, 80 TS, 32 SQL, one CSS; matches Phase 0.1 counts. No conventional test/spec files found; external CI is unknown. |
| Architecture guidance | filename discovery | No tracked `AGENTS.md` located; none created because this phase permits only four documentation files. |

### Phase 0.1 reconciliation

| Prior finding | Current disposition / discrepancy | Evidence |
|---|---|---|
| 41 routes, 322 TSX, 80 TS, 32 SQL | Counts match; no inferred new domain implementation. | Current discovery; `App.tsx:106–147`. |
| Tour obscures sign-in | **Reproduced.** Current hook limits auto-start to Data Agent but does not deactivate an already active tour after auth redirect. | B: desktop/mobile `/data-agent → /auth`; S: `useOnboarding.tsx:78–116`; global overlay `App.tsx:93–95`. |
| Mobile destination mismatches | Still present in current arrays and mounted IDs. Authenticated taps unverified. | `MobileBottomNav.tsx:38–55`; `DataAgent.tsx:73–125,624–627`. |
| Events mobile sidebar absent | **Reproduced:** computed display none, width zero, no replacement menu in screenshot. | B: 390×844 Events/Explorer; `AppShell.tsx:54–156`. |
| Distinct dataset stores | Qualify: library writes Feed's legacy mirror; not wholly disconnected. Cleaning/version continuity still missing. | `datasetLibrary.ts:52–68,103–105`; `DecisionFeed.tsx:90–113`; `Dashboards.tsx:84–95`. |
| Cleaning workspace-local | Stronger defect: server requests `cleanedData: []`, client accepts truthy empty array, workspace can select zero rows. Not remotely reproduced. | `DataPreview.tsx:127–142`; `data-agent/index.ts:1040–1050`; `DataAgent.tsx:273–284,308–310`; L: empty array truthiness. |
| Dashboard implemented/unverified | Too coarse: share action/response mismatch, incompatible shared snapshot, hydration race and zero-bound filter defects now mapped. | `Dashboards.tsx:112–177,259–347`; `share-dashboard/index.ts:122,201–236`; `SharedDashboard.tsx:18–32,80–115`. |
| Statistical and AI forecasting | Mounted Analytics forecast uses `PredictiveAnalytics` and an AI JSON generation endpoint; fitting/calibration cannot be inferred from algorithm names. | `AnalyticsShell.tsx:147–152`; `PredictiveAnalytics.tsx:172–174`; `predictive-forecast/index.ts:206–229`. |
| Scheduled report delivery placeholder | Preserve simulated code finding, **qualify reachability**: no mounted consumer found for ScheduledReportsPanel, ReportForge or AutoReportEngine. | Source import/use discovery; `ScheduledReportsPanel.tsx:225–237`. |
| Date-growth placeholders/outlier rate | **Locally reproduced:** increasing numeric data yields empty growth/stable date result; outlier rate can be 110%. | L; `statisticsEngine.ts:429–452,495–496`. |
| No automated suite | Still no root test script or conventional filenames. | `package.json:6–11`; discovery. |
| Previous public checks/build success | Historical only; replaced by dated observations below. | Phase 0.1 `:58–79`; current evidence IDs V01–V06. |

## 3. Validation actually executed

No manual build/typecheck or package installation was run; the preview harness owns compilation. This is not a numerical/security certification pass.

| ID | Executed command / action | Actual result and boundary |
|---|---|---|
| V01 | `git status --short`; `git branch --show-current`; `git status --porcelain=v1`; `git log -1 --format='%h %s'` | Clean initial tree; recorded branch/commit. No resets/checkouts/commits. |
| V02 | `rg --files` with exclusions; `rg -c '<Route path=' src/App.tsx`; targeted source reads | Counts above; no conventional test/spec suite located; exact source paths re-established. |
| V03 | Read `/tmp/observability/build-errors.log` and runtime log when present | Preview recorded `build OK` at `2026-10-20T06:51:34Z`; historical/current harness evidence, **not an executed manual build**. No runtime-log finding was available from that read. |
| V04 | `python3 /tmp/browser/phase02/check_baseline.py` | Completed: 18 desktop visits (1280×1800), seven mobile visits (390×844), empty auth submit, local fixture Analytics render. Zero uncaught page errors/document-level horizontal overflow on those route visits. 28 requests deliberately blocked in this run. |
| V05 | `python3 /tmp/browser/phase02/check_local.py` | Completed: synthetic statistics probes, loaded invalid-module/KPI navigation, collapsed-link names, Escape recovery, mobile loaded KPI. Assertions mean(x)=2, sum(y)=12, Pearson=1 passed. Date placeholders, 110% outlier rate, missing link names and non-closing Escape reproduced. |
| V06 | `python3 /tmp/browser/phase02/check_auth_validation.py`; screenshot inspection | Empty-submit email/password messages were asserted visible and inspected; native `:invalid` count was zero (validation is Zod-based, `Auth.tsx:16–17,37–57`). Reviewed auth-tour obstruction, Events mobile navigation loss, static monitoring, empty and loaded Analytics, mobile builder toolbar, mobile hero, blocked-share error and search palette. Loaded desktop Analytics header sits under fixed marketing navigation; floating Share overlaps mobile module controls. |

### Browser safety and interpretation

Fresh ephemeral browser contexts only. No customer credentials or existing sessions were used. The app's **Firebase** sign-in is not established by a managed Cloud session; no account was minted or created and no login/provider settings were verified. Account-required journeys remain blocked for certification, not considered passed.

Browser interception blocked **all function calls**, external non-GET/HEAD/OPTIONS requests, sign-in endpoints and analytics tracking where configured. This prevents AI spending and functions that write on nominal reads (workspace bootstrap; shared-view counters). Ordinary GETs were allowed; this audit does not claim zero network activity. Local diagnostic records were written only to ephemeral browser localStorage on localhost. No production ingestion, save, message, payment, share creation or delivery was triggered.

`/shared/phase02-nonexistent` showed “Share unavailable” after deliberate function blocking: **induced transport failure**, not proof that the deployed token lookup is broken. `/analytics/not-a-module` with no dataset initially showed no-data state; with the local fixture it retained the invalid URL and rendered Business Health. No fabricated successful backend responses were injected.

The three-row fixture contains month/revenue/cost = Jan(100,60), Feb(120,70), Mar(140,80). Loaded KPI shows Revenue **260**, Cost **150** despite full-fixture sums 360/210; source confirms second-half aggregation while labeling `SUM(column)` (`statisticsEngine.ts:262–295`). This establishes that presentation/method ambiguity for this fixture, not correctness of every KPI.

### Available safe checks not executed

- Root build scripts exist, but were not invoked under the managed preview constraint; no build certification inferred.
- No repo test command exists; no install or replacement test infrastructure introduced.
- Future lint/typecheck tooling requires an approved/documented command; no passed typecheck claimed.
- Authenticated fixture readback, external connector tests, numerical coverage, hosted policies/providers, calibrated forecasting, accessibility/contrast automation and performance benchmarks remain unexecuted.

Temporary evidence is under `/tmp/browser/phase02/` (scripts, JSON, logs, screenshots); temporary paths are not durable repository deliverables. This documentation preserves the outcomes and boundaries without adding further tracked files.

## 4. Security risk register — preserved, not remediated

Prior risk IDs retained. Severity is prioritization, not proof of exploitation. Effective deployed policies, gateway configuration and external protections were not inspected; no cross-tenant or hostile outbound tests were attempted.

| ID | Priority | Current source evidence | Boundary / required controlled validation |
|---|---|---|---|
| SEC-01 | P0 review | `share-dashboard/index.ts:103–114,201–269` decodes identity claims without signature verification. | Owner operations need tampered/expired/wrong-audience rejection tests; live exploitation unverified. |
| SEC-02 | P0 review | `events-query/index.ts:35–54` accepts org ID with privileged client and no visible membership check. | User A/B negative org test in isolated environment; RLS cannot be assumed to govern service-client reads. |
| SEC-03 | P0 review | `scheduled-sync/index.ts:148–178`; `supabase/config.toml:30–31` job execution lacks evident caller gate in source. | Deployed reachability/credential perimeter and job ownership unverified. Do not execute production jobs. |
| SEC-04 | P0 review | `fetch-connector-data/index.ts:73–89,300–320,349–383` accepts caller configuration/outbound URLs. | Verify identity, allowlist/redirect/private-address/resource controls separately; no SSRF exploit established. |
| SEC-05 | P1 review | `20260718073431_b6aa127d-a710-4cda-83ab-f120221d7404.sql:400–431` security-definer bootstrap accepts UID. | Edge callers derive identity; effective RPC grants and direct caller binding remain unverified. |
| SEC-06 | P1 review | `20260403125837_1c22e2ef-a3fd-4757-b7fe-eebdf7c477bd.sql:36–48,67–70,108–111` historical broad insert checks. | Inspect effective deployed policies/later overrides before exposure claim; migration history alone is insufficient. |
| SEC-07 | P1 review | `events-ingest/index.ts:38–59` accepts source ID without explicit same-org check. | Validate org/tenant/source integrity with two controlled scopes. |
| SEC-08 | P1 review | `datasetLibrary.ts:15–28`; `useAuth.tsx:108–110`; `EventDetails.tsx:13–20` unscoped local keys/cache. | Same-browser account switch/local residuals not runtime exercised; no proven remote disclosure. |
| SEC-09 | P1 review | `share-dashboard/index.ts:124–138,175–214` discovery/listing and password behavior. | Separate opt-in, expiry/revoke/attempt limits and listing consent tests; no shared token opened live. |
| SEC-10 | P1 review | `webhook-receiver/index.ts:21–75` identifier authority/header/payload storage, no shown signature check. | Signature/replay/unknown-token/retention tests; storage constraints/perimeter may affect outcome. |

Additional scope risks: Explorer function auth versus direct Details database identity (`EventDetails.tsx:13–20`; `useAuth.tsx:43–55`); authenticated connector-configured outbound URLs (`live-connectors/index.ts:252–254,571–582`); raw row persistence contradicts absolute browser-only wording (`DataUpload.tsx:162–183`; `save-dataset/index.ts:57–77`). Verified-token ownership filters in Live Connectors are a **positive source finding**, not connector end-to-end certification.

## 5. Ranked backlog

Categories are deliberately separate; none is implemented here. P0 review = urgent security/trust triage; P1 = high-impact correctness/continuity; P2 = subsequent refinement.

| Rank / category | Work item | Evidence / impact / dependency / regression risk |
|---|---|---|
| 1 · Security/authorization · P0 review | SEC-01–04 controlled authorization review | Register above; exposure unverified; requires isolated accounts/environment and separate approval; high integration risk. |
| 2 · Functional correctness · P1 | Empty cleaning contract | `DataPreview.tsx:127–142`, `data-agent/index.ts:1040–1050`, `DataAgent.tsx:273–310`; possible loss of active rows; coupled client/server change and spending-safe fixtures needed. |
| 3 · Analytical correctness/simulated results · P1 | Distinguish simulated ML/generated forecast metrics and half-row KPI method | `data-agent/index.ts:883–1006`; `predictive-forecast/index.ts:293–301`; L KPI probe; trusted decisions affected; separate numerical/messaging scope. |
| 4 · Functional correctness · P1 | Dashboard share/action/snapshot/readback and dataset race | `Dashboards.tsx:112–130,259–347`; viewer contract mismatch; saved outputs affected; auth/contracts needed, high regression risk. |
| 5 · Functional correctness · P1 | Equal-timestamp event cursor, source integrity, false ingestion success | `events-query/index.ts:65–79`; `eventsApi.ts:70–89`; isolated fixtures required; medium/high risk. |
| 6 · UX continuity · P1 | Mobile Data Agent unmatched destinations | `MobileBottomNav.tsx:38–55`; existing panel IDs; narrow isolated frontend change; low/medium risk. **Recommended first implementation.** |
| 7 · UX continuity · P1 | Mobile Events navigation missing | B plus `AppShell.tsx:54–156`; shared-shell accessibility work; separate second slice. |
| 8 · Dataset/state integration · P1 | Raw/cleaned/sampled provenance and persistent context | `DataAgent.tsx:204–214,273–284`; `datasetLibrary.ts:15–105`; three stores; high-risk domain contract work. |
| 9 · Functional correctness · P1 | Zero filter bounds / stale dataset reopening / atomic snapshot | `Dashboards.tsx:158–177,259–277`; `feature-history/index.ts:41–75`; needs focused regression fixtures and remote approvals. |
| 10 · UX continuity · P2 | Tour deactivation on auth redirect; invalid Analytics module recovery | B plus `useOnboarding.tsx:78–116`; `AnalyticsShell.tsx:210–215`; low/medium-risk separate changes. |
| 11 · Shared-shell/design-system · P2 | Fixed-navbar header overlap, floating Share obstruction, collapsed names and palette focus/Escape | B screenshots and keyboard checks; `AppShell.tsx:84–109,159–180`; preserve shared primitives and routes. |
| 12 · Functional correctness · P2 | Persistence/API false success and export failures | `patchSupabaseFunctions.ts:83–105`; `datasetLibrary.ts:42–68`; `ReportGenerator.tsx:232–285`; contracts and caller map required. |
| 13 · Analytical correctness · P2 | Numerical null/date/outlier boundaries and calibrated forecasts | L 110% rate/stable dates; `statisticsEngine.ts:429–496`; deterministic reference suite prerequisite. |
| 14 · Shared-shell/design-system · P2 | Theme/token reconciliation, touch/focus/contrast, quiet loaded surfaces | `index.css:10–23,135–148,260–270,328–334`; no WCAG conformance claimed; preserve brand, no new system. |
| 15 · Future capability · Not delivered | Operational Event monitoring/search/analytics/settings, source onboarding, real scheduled reports; Incident Intelligence/Entity Graph/Markdown-as-Logic/Production Intelligence | Fixed Event files; dormant mocked scheduler; no dedicated future-domain routes in `App.tsx`; discovery/contracts before implementation. |

## 6. Approvals and unresolved questions

1. Approve findings and the **single mobile-navigation slice** in the scope proposal before source edits.
2. Separately approve security/persistence/API/analytical work; the UI slice will not resolve those risks.
3. Provide an approved isolated Firebase test context and permitted data/workspaces for authenticated certification; no credentials requested or used in this phase.
4. Authorize a bounded test spend only if AI execution must be verified; none incurred here.
5. Confirm whether scheduled-report components should remain dormant, be retired or receive separate delivery discovery; do not imply current delivery.
6. Decide the canonical install/validation path in a later engineering scope; both existing locks remain unchanged.

**STOP:** assessment only. No source, configuration, dependency, lockfile, schema or infrastructure changes authorized or performed.
