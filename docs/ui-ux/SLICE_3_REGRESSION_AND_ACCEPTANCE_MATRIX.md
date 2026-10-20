# Slice 3 — Regression and acceptance matrix

20 October 2026. Baseline, not final certification.

| Boundary | Baseline evidence | Required acceptance |
|---|---|---|
| Slice 1 numerical helpers | 12 checks passed this turn | All retained and passing after changes |
| Slice 2 continuity | 25 checks passed this turn | All retained and passing after changes |
| Current preview | Latest harness log: build OK | Latest post-change harness build/typecheck evidence |
| Primary route render | `/`, `/auth`, `/analytics`, `/decisions`, `/dashboards`, `/app/events`, `/data-agent`; 1280×1800; no page errors or root overflow | Every registry route accounted for, desktop/mobile render and action checks |
| Dataset workflow | Previous Slice 2 local-fixture checks only | Upload/inspect, same-name switching across modules, clean/reload, filters, unknown totals, stale finding rejection |
| Saving/export | Cloud integration unverified | Real save/reopen/filter preservation and confirmed download; explicit errors when blocked |
| Navigation | Invalid mobile panel IDs; Events lacks phone navigation | All primary and contextual destinations work, active state, direct links, back/forward, keyboard |
| Themes | Source conflicts override light palette | Light/dark semantic-token consistency and screenshot inspection |
| Responsive | Only 1280 baseline captured this turn | 1440/1280/1024/768/390/320, scrollable tables, accessible tools and dialogs |
| Account boundaries | Deterministic ownership checks passed | No stale state on logout/account changes; real authenticated flow separately verified |
| AI/connectors | Not exercised; no paid calls authorized | No automatic calls; truthful loading/failure and scope; live operation explicitly unverified if unavailable |
| Accessibility | Source shows unnamed composer buttons | Named controls, focus visibility, keyboard dismissal/navigation, contrast inspection |
| Placeholders | Events monitoring/search/analytics/settings; inert alerts | Honest unavailable states; no false success or fake measured outputs |

## Repeatable browser suite
Use available Python Playwright without adding a dependency. Keep durable test source in the project and screenshots/runtime output under `/tmp/browser/slice3`. Isolated fixtures must block paid AI and production mutations and be labeled accordingly. Real authenticated integrations are a separate gate, not inferred from fixture rendering or an injected Cloud session: the application actually authenticates with Firebase.

## Baseline screenshot set
`/tmp/browser/slice3/before-{home,auth,analytics,decisions,dashboards,app-events,data-agent}.png`. Baseline script: `/tmp/browser/slice3/baseline.py`. Screenshots inspected for Analytics, Decisions and Data Agent. The latter shows onboarding over the redirected sign-in page; investigation must distinguish current auto-start restrictions from an already-open overlay surviving route change.
## Executed post-change results
- `bun scripts/verify-local-analysis.ts`: 12 checks passed, unchanged.
- `bun scripts/verify-dataset-continuity.ts`: 25 checks passed, unchanged.
- `python3 scripts/verify-slice3-ui.py`: 183 isolated browser assertions passed; zero unhandled page exceptions. Every current route captured at 1280/390; core interactions checked at 1440/1280/1024/768/390/320.
- Actual local UI checks: same-name datasets distinguished by ID; Overview selection subscription; cleaning/raw retention/reload; date filtering; original/unknown/sampled disclosures; CSV download contents; six destinations; direct links and browser history; mobile tools; sample loading; named question controls; failed validation; signed-out save feedback; dialog fit/dismissal; dark preference persistence.
- Remote application requests intercepted with an explicit test error. No production writes or paid AI evaluation. HTTP/console errors from deliberate failures are expected; zero page exceptions does not mean zero network/console messages.
- Latest harness log checked after edits: `build OK`. No manual build/typecheck was invoked.

## Not certified
Real Firebase sign-in/signup/provider configuration; cloud upload/save/reopen and saved filter restoration; live connector credentials/retrieval; paid AI question context/response/credit enforcement; report generation; production sharing; billing; account-switch race behavior in authenticated UI. Ownership/staleness is covered deterministically, not by a live account session.
Full per-route deep-content/contrast audits and screenshot diff baselines are not complete. Original baseline screenshots were not available after context restoration; current screenshots cannot be presented as before/after pairs.
