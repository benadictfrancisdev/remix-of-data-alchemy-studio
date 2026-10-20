# Slice 3 — Route and component inventory

20 October 2026. Read-only production-component audit before reconstruction. Registry evidence: `src/App.tsx`, lines 106–147. **41 explicit patterns plus catch-all**, not 41 verified capabilities.

## Scope reconciliation
The newly uploaded Slice 3 specification explicitly authorizes complete frontend reconstruction, superseding the older roadmap's Slice 3 numbering. Its six destinations (Overview, Data, Analyze, Decisions, Dashboards & Reports, Events) govern this work. Phase 1 five-domain navigation was a proposal, not implemented behavior. Preserve all existing URLs; Overview may be an additive route. Do not infer that similarly named implementations are interchangeable.

## Every registered route
The initial audit counted 40 explicit patterns plus catch-all; the earlier 41-explicit wording was a counting error. The additive `/overview` now brings the registry to 41 explicit patterns plus catch-all (42 total).

| Route | Actual page | Classification / caveat |
|---|---|---|
| `/overview` | Overview | Additive browser-library workspace entry |
| `/` | Index | Public marketing |
| `/auth` | Auth | Firebase authentication |
| `/data-agent` | DataAgent | Core workspace; 26 state-selected panels |
| `/cognitive` | CognitiveLanding | Mode/onboarding entry forwarding to Data Agent |
| `/pricing` | Pricing | Pricing/billing discovery; retain entitlements |
| `/persona-reports` | PersonaReports | Persona demonstration, not current-data reports |
| `/about` | About | Public information |
| `/founder` | Founder | Public biography |
| `/about/founder` | Founder | Existing alias |
| `/benadict-francis` | Founder | Existing alias |
| `/about-spaceforge` | AboutSpaceForge | Public brand information |
| `/platform` | Platform | Public platform marketing |
| `/ai-data-analysis` | FeaturePage | Marketing, not analytical execution |
| `/forecasting` | FeaturePage | Marketing, not forecasting workspace |
| `/anomaly-detection` | FeaturePage | Marketing |
| `/decision-intelligence` | FeaturePage | Marketing, not Decisions |
| `/ai-cfo` | FeaturePage | Marketing, not operational CFO tooling |
| `/blog` | Blog | Editorial index |
| `/blog/benadict-francis-founder-building-ai-for-the-next-generation` | BlogFounderAI | Editorial |
| `/blog/indian-business-intelligence-features-explained` | BlogIndianIntel | Editorial |
| `/privacy` | Privacy | Legal |
| `/terms` | Terms | Legal |
| `/docs` | Docs | Help/documentation |
| `/shared/:token` | SharedDashboard | Public token view; real sharing dependency |
| `/leaderboard` | Leaderboard | Supporting leaderboard |
| `/use-cases` | UseCases | Public use-case discovery |
| `/compare` | Compare | Product comparison, not dataset comparison |
| `/dashboards` | Dashboards | Authoring/save/export/share |
| `/decisions` | DecisionFeed | Effective-dataset heuristic findings; examples when empty |
| `/analyze/:slug` | AnalyzeUseCase | Template analysis entry |
| `/analytics` | AnalyticsHub | Dataset Analytics overview |
| `/analytics/:module` | AnalyticsHub | Ten URL-selected modules |
| `/app/events` | EventsDashboard | Auth-dependent stats; explicit sample ingestion mutation |
| `/app/events/explorer` | EventsExplorer | Auth-dependent listing, filtering, pagination |
| `/app/events/explorer/:eventId` | EventDetails | Record details; related/history subsections incomplete |
| `/app/events/sources` | EventSources | Static catalogue; no connect handler |
| `/app/events/monitoring` | EventMonitoring | Static placeholder |
| `/app/events/search` | EventSearch | Static placeholder |
| `/app/events/analytics` | EventAnalytics | Static placeholder |
| `/app/events/settings` | EventSettings | Static placeholder |
| `*` | NotFound | Fallback |

## Shells and primary actions
- `Navbar`: independent desktop/mobile lists; mobile omits Analytics, both omit Dashboard/Events discovery. Global floating share/assistant controls can compete with page controls.
- `DataAgent`: five groups, 26 tools, stale “14 modules” comment. Upload/preview/clean use existing parser/library/save logic; explicit analysis uses existing API/auth/credits. `activeTab` is not URL-addressable. Keep context-key remount and owner subscription.
- `MobileBottomNav`: unmatched IDs `powerbi`, `connect`, `nlp`, `ml`, `dashboard`, `stream`; six of thirteen entries fail to mount a panel. Valid tools absent from overflow. Use authoritative panel definitions rather than inventing an ML/stream equivalent.
- `AnalyticsShell`: overview/kpis/insights/trends/forecast/anomalies/segments/compare/recommendations/ceo. Effective rows, date filters, saved views and scope keys are load-bearing. Invalid module silently renders overview; comparison join callback is empty.
- `DecisionFeed`: local findings/evidence and sharing. Connected Act only displays a queued-success toast; Alerts falsely claims push enabled. WhatsApp/email are unavailable. No execution service exists in these handlers.
- `Dashboards`: own authoring shell; desktop-only fields/chart/AI rail. Save requires user and cloud-backed source; browser-only references rejected. Export needs ready data, sharing needs saved document. Retain generation guards and saved filters.
- `AppShell`: Events sidebar absent on mobile; collapsed links lack names; search palette has no real search and notification control is inert. Event source catalogue is not the dataset connector workflow.
- Auth is Firebase, not the injected Cloud session. Preserve sign-in handlers/profile synchronization; do not claim hosted-auth verification from session availability.

## Shared foundation and defects
Existing shadcn controls, `spaceforge` presentation primitives and `StateView` are reusable. Global CSS has competing root/dark palette blocks that override light colors; `useTheme` defaults dark despite older light-default memory. Sonner already uses the app theme. DataChat icon buttons/input lack accessible names. Onboarding auto-start is workspace-gated in source, but baseline browser observed an open tour remaining over redirected sign-in: test route-change dismissal.

## Duplicate discovery, not capability deletion
Chat/NLP; predict/forecast chat/Analytics forecast; deterministic feed/AI decisions; automatic dashboard/builder; KPI cards/Analytics KPIs; narratives/executive briefs; stakeholder/full reports all overlap in discovery but may differ in contracts. Keep valid tools contextual until compared. Dormant simulated ML/scheduled delivery is not a verified workflow.

## Baseline and boundaries
Current harness build OK; 12 Slice 1 and 25 Slice 2 deterministic checks rerun and passed. Seven primary routes captured at 1280×1800 with no page errors or root overflow. This is signed-out rendering, not production certification. Preserve ownership, content identity, cleaning locality, filters, caps, stale-completion guards, privacy, billing, API and sharing semantics. Source evidence of existing raw-row cloud saving conflicts with blanket browser-only claims; no new upload behavior is authorized here.
## Post-reconstruction disposition
- All 42 current registry patterns exercised at 1280 and 390 pixels in isolated signed-out contexts; dynamic routes use a real template/module slug and deliberately invalid share/event identifiers.
- Product routes share WorkspaceShell. Events use contextual tabs; Data panels use shared desktop/mobile IDs and `?tab=`.
- Homepage uses the neutral presentation and existing product image. Public marketing, biographies, legal, pricing and documentation retain existing content while inheriting the centralized theme, radii, typography and neutral background adapter. This is shared restyling, not individual content recertification.
- No-data Decisions now has no example findings or fabricated score. Inspect finding expands evidence; alerts report unavailable instead of success.
- Existing marketing promises, legal/privacy copy and persona example percentages were not substantively audited or rewritten; they are documented exceptions, not verified analytical claims.
