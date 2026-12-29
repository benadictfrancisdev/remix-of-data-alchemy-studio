# Roadmap — SpaceForge Next (Full Reconstruction)

Phase 1 (docs) complete. Executing implementation slices per approved plan.

## Single AI function (Ask + Insights)
- [x] One `ai` function for ask/insights/report with sign-in, dataset ownership, atomic 1-credit charge and refund, JSON validation with one retry, 30s timeout; older AI entry points retired (410). Ask and Insights rebuilt; 109 tests pass; full-row availability and canonical column ownership checked; guest browser run passed (Ask chart/table, save/reopen, Insights totals/change/categories/missing, 375px) with zero backend calls.
- [x] Owner chose Lovable AI over an own Gemini key; real model replies for ask, insights and report passed the validators.
- [x] AI path of Ask and Insights checked in the browser with a stand-in reply (`scripts/verify-ai-path.py`): plan → browser-calculated chart/table, save, cannot-answer, no-credits fallback + upgrade dialog, insights/report figures from browser facts, unknown evidence dropped, failure state; no rows or personal columns sent. Deployed function refuses signed-out and forged callers (401); older AI entry points answer retired.
- [x] Live signed-in Ask answer through the deployed function, with 1 credit charged (2026-12-29, temporary account, since deleted). The 30-second cut-off is not applied to Lovable AI calls (a cut-off call still bills).

## Payments
- [x] Pro checkout now charges INR 999 per month (Razorpay rejected USD on this account); the pricing, legal and metadata copy follows.

## International + legal
- [x] Country-neutral wording, no INR defaults; browser-locale formatting; per-dataset currency; day/month-first choice; Privacy, Terms, Refund (no refunds), Contact; account deletion; refund button removed. 85 tests, 47 routes at 375px with no sideways overflow, UK-locale browser run and database self-test passed.
- [x] Delete account dialog exercised live with a password account (2026-12-29). Not exercised: Google re-sign-in path, Settings at 375px with real account data.
- [ ] Owner to supply: legal business name, address and governing law for Terms/Privacy.

## Analytics 2.0
- [x] Current Unkey request: dark/lime shared design across all routes, including workspace and portal controls; generated network-image homepage with pause/reduced-motion signal animation. Shared tokens/no overflow verified across 40 static routes, seven reduced-motion pages, desktop/mobile screenshots and manual Studio create/edit/filter/export/reload; 33 tests pass and no AI calls. Authenticated live content and external deployment are not certified.
- [x] Current Builder design request: cyan technical public styling, product-focused homepage, 6px shared controls and presentation-only route/scroll motion. Verified desktop/mobile navigation, seven routes in reduced-motion mode, manual Studio create/edit/filter/export/reload with zero AI calls and 31 regression tests. Retained white workspace; authenticated cloud services and published deployment remain outside this presentation verification.
- [x] Current design request: Lotus-inspired monochrome public tokens, precise homepage/navigation and square shared controls; preserved white/blue workspace. Desktop/mobile screenshots and manual chart/KPI/filter/edit/export/reload flow verified with zero AI calls; 33 regression tests pass. Live authenticated services and external deployment are not part of this presentation change.
- [ ] Published Studio route: Vercel SPA fallback corrected to `/index` for clean URLs; 24 checks and manual creation/edit/reopen browser flow pass, zero AI requests. Live custom-domain verification blocked until external Vercel redeployment; that domain is not connected to Lovable publishing. Official Lovable `/studio` already returns 200.
- [x] Current request: Create dashboard opens manual visualization configuration; named KPI creation (300), edit (70), reopening after reload and mobile layout verified with zero AI requests. 31 regression tests pass; existing AI integration remains unlinked and unchanged.
- [x] Current fix: full-row IndexedDB persistence + full-data Studio loading, original-file recovery and exact validated employee links. Verified 12,001 CSV rows, 6,300 rows across three Excel sheets, full/linked KPI totals and reload, record pages, account isolation; 54 tests pass. No AI, migration or deployment. Browser memory limits and cloud full-data processing remain uncertified; see docs/architecture/FULL_DATA_STUDIO_REPORT.md.
- [x] Manual Studio browser workflow: audit, no-AI three-panel debounced live builder, exact employee/global filters, supporting records/export, per-tile dataset binding and persistence. 45 tests + 42 continuity/analysis checks pass; isolated browser end-to-end verified with AI blocked. See docs/architecture/MANUAL_STUDIO_COMPLETION.md.
- [ ] Manual Studio full-spec gates: cloud full-data/server aggregation waits on full-ingestion privacy/provenance approval; browser full-data and explicit cross-dataset employee mappings are delivered. Authenticated organization permissions, sensitive-field export policy, KPI comparison/target/ratio metrics and large-data concurrency certification remain undelivered.
- [x] Current brief: prompt-based creation in Dashboard Studio, editable definitions, strict validation, browser-local named dashboards and acceptance checks. 29 Bun tests + 42 continuity/analysis checks + desktop/mobile and intercepted-AI browser flows passed; data-agent deployed and live unauthorized request rejected. Live Firebase AI/credit debit remains unverified; browser row limits and server-side dataset execution are not resolved. See docs/architecture/PROMPT_CHART_COMPLETION_REPORT.md.
- [x] White workspace theme (workspace only) + collapsible left sidebar
- [x] Data Explorer (/explore): fields, group/values/filters, date grain, plain-English builder, chart/table, CSV export
- [x] Dashboard Studio (/studio): user-built KPI cards/bar/line/pie/table tiles (edit, reorder, delete, saved per dataset) + editable data grid (cells, add/delete rows) — verified in browser
- [ ] Dashboard Studio next: send Explorer results to dashboard tiles, cross-filtering, drill-down/through
- [ ] Semantic model (saved measures, dataset relationships/joins in Explorer)
- [ ] AI explanation of verified Explorer results (low-token summary only)
- [ ] Server-side query engine for cloud datasets + tenant-isolation tests

- [x] Current upload defect — reproduced signed-out demo blocking real files; enabled browser-only demo imports, explicit chooser, same-file retries and visible errors. CSV/JSON/all-sheet Excel/merged CSV → preview → reload verified, no cloud writes; 25 continuity and 12 analysis checks pass. Signed-in cloud save remains under the live acceptance gate below.

- [x] Current request — S logo on authentication and brand introductions; sample spreadsheet-to-revenue side motion verified at 1280/986/390, pause persistence and reduced motion checked; no account creation or live AI calls tested.

- [x] Approved homepage refinement — restored Inter Tight, removed external dial connectors, simplified rotation and centred S; verified 1280/604/390 layouts, pause persistence, reduced motion and sample navigation; preview build OK.

- [x] Slice 1 — Correctness & context: fixed RC-1..RC-9, RC-12 (sampling, forecast context, stats mismatch, concise Q&A, honest ML estimates, cache fingerprint, deep-mode credits, confidence scale, PII leak, fabricated fallbacks) + bun regression checks; edge functions deployed
- [x] Slice 2 — Dataset continuity implementation and bounded verification; report in docs/architecture/SLICE_2_COMPLETION_REPORT.md. Authenticated cloud save/reload and paid AI evaluation remain unverified; stopped before Slice 3.
- [x] Slice 3 — Frontend reconstruction, route inventory, shared theme/shell, core local workflow, 183 isolated browser assertions and completion report. Full production certification is not claimed.
- [ ] Slice 3 live acceptance gates — blocked on authorized Firebase testing and live integration access: cloud upload/save/reopen, live AI/connectors, reports/sharing, billing and authenticated account switching.
- [x] Slice 4 — Navigation & shared shell folded into Slice 3: desktop/mobile/Event navigation.
- [x] Slice 5 — Core module presentation folded into Slice 3; dormant capabilities and live services remain explicitly uncertified.
- [ ] Slice 6 — Security & operational defects (razorpay-payment auth, admin allowlist, Team Hub, Decision Feed Act)
- [ ] Slice 7 — Full production certification pending live gates; local regression/responsive checks passed, comprehensive contrast/performance audit remains.
- [x] Slice 3 implementation report — docs/ui-ux/SLICE_3_COMPLETION_REPORT.md; full-reconstruction certification not claimed.
- [x] Obsidian & Silver: landing, app theme, Analytics composer, Usage & Billing (signed-in billing unverified)
- [x] Logo and homepage refresh — silver-blue orbital logo, centered branded opening, Outfit typography, matching browser icons.

- [x] Graphite redesign — monochrome near-black tokens on every route, glowing main button, split hero with hexagon spiral, framed product panel and bento sections; desktop/mobile homepage and workspace checked in browser.

- [x] Six-item sidebar (Home, Data, Dashboards, Ask, Insights, Settings); other destinations hidden and redirected to Home, code kept.
- [x] Visible sign-in errors, Home "Upload a file"/"Try sample data", upload summary and one-click "Create my dashboard" with local-rule fallback.
- [ ] Signed-in check of the AI-planned dashboard and of a real new sign-up (needs a real account; not run to avoid creating accounts and spending credits).
- [x] Server-enforced plans (plans/subscriptions/usage), atomic AI credits with refund, DB limits, upgrade dialog, usage in Settings.
- [ ] Signed-in check of Settings usage and a real AI charge/refund (needs a real account).
- [ ] Pricing page still lists Starter/Pro/Team; only free and pro exist on the server (waits on owner).

## Security follow-ups (deep scan, Dec 27 2026) — waiting on the owner's go-ahead
- Connector, database-connection and sync features let a signed-in user make the backend contact any address (hidden screens today).
- Demo mode lets signed-out visitors use AI answers, analysis and forecasts (rate-limited, by design); decide whether to require sign-in.
- WhatsApp insight sending accepts any phone number; events screens have cross-organization gaps (hidden today).
- Policy helper checks (role and organization membership) can be called by visitors; removing that needs the hidden dashboards/events queries reworked first.
- Timer runs every 5 minutes for one active scheduled job and uses the public key; move it to the managed scheduler secret or pause it.
- Dependencies: vite 5 (dev-server advisory, needs v6) and jspdf 3 (needs v4) are major upgrades.
- Raw-button chips on Ask and older hidden screens, fixed colours in exports and optional chart palettes still bypass the shared theme.
- [x] Older Data screens moved onto the shared AI service (2026-12-29): Charts AI chat and AI report, Full Report, Power BI (AI dashboard, tile explain, editor, goal dashboard, insights panel, profiling), Predict and Forecast. Figures are browser-calculated (`src/lib/aiAssist.ts`, `src/lib/forecast.ts`, `src/lib/powerbiLocal.ts`); `scripts/verify-older-ai.py` covers Charts, Full Report and Power BI with a stand-in reply. Predict/Forecast are admin-only and were not browser-checked signed in.
- [x] Remaining Data tools on the shared AI service (2026-12-29): Stakeholder Report, Full Narrative, Anomaly Watch, Decisions, AI Scientist, Indian Intel ×5 via `AiBrief`; Hypothesis via `GroupComparison` (`src/lib/groupTest.ts`); NLP Engine opens Ask; Preview validation is local. `scripts/verify-ai-briefs.py`.
- [ ] Still calling the switched-off service (admin-only or unlinked): Master Dashboard sub-panels, Predict ML panels (clustering, anomaly, prediction, tuning), founder/scientist/autonomous sub-tools, workflow orchestrator, collaboration AI. Signed-in real AI confirmed live (2026-12-29, temporary accounts, deleted) for Ask, Insights explain and report, Full Report, Stakeholder Report and the Charts AI report (`scripts/verify-ai-live.py`, spends real credits).
- [x] AI Credits box reads the server plan record and reloads after every AI request (2026-12-29); Full Narrative, Anomaly Watch, Decisions and AI Scientist confirmed live signed in (`ONLY_BRIEFS=1 scripts/verify-ai-live.py`, needs those tabs unhidden for a non-admin test account).
