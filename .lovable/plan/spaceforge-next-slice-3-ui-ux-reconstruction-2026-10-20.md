# SpaceForge Next — Slice 3 UI/UX reconstruction

## Goal
Rebuild the existing frontend into a calm, light-first analytics experience with a working dark theme and one connected workflow: Bring in data → Understand → Analyze → Inspect findings → Save/share.

## Audit findings
- 41 registered route patterns plus fallback, including public pages, aliases, core workspaces and incomplete Events screens.
- Six mobile Data Agent destinations do not open a valid panel; Events has no mobile navigation and dashboard tools are desktop-only.
- Conflicting theme declarations override light colors; some action buttons imply alerts or execution that do not exist.
- All 37 existing deterministic checks passed. Seven primary pages rendered without page errors at desktop size; authenticated integrations remain unverified.

The three requested audit/specification documents have been created. The uploaded specification replaces the older Slice 3 roadmap scope.

## Stage A — Shared foundation
- Consolidate semantic light/dark tokens, typography, surfaces, focus and responsive controls; respect saved preferences.
- Establish one authoritative six-destination workspace navigation: Overview, Data, Analyze, Decisions, Dashboards & Reports, Events.
- Preserve existing URLs; add an Overview entry using real recent datasets. Make Data Agent panels addressable for direct links and browser history.
- Reuse existing controls and state components; remove conflicting decorative workspace styling, not working capabilities.

## Stage B — Core workflow
- Recompose Data preparation and selection around compact source/scope indicators and the existing upload, preview and browser-only cleaning behavior.
- Make the question composer the primary Analyze interaction; expose Statistics, Analytics and specialist tools contextually.
- Improve plain-text answer readability, actual provenance/scope, accessible controls and honest failures without changing the AI contract.
- Reconstruct Decisions around current findings; replace false queued/alert success with useful inspection or honest unavailable states.
- Align dashboard/report layouts, mobile tools, unsaved/saved states and confirmed export feedback while preserving filters and hydration guards.

## Stage C — All remaining routes
- Apply the shared system to Events, connectors, advanced tools, authentication, pricing/account surfaces and public pages.
- Keep real capabilities and existing access rules; clearly label incomplete Event search/monitoring/settings instead of promising ingestion unlocks them.
- Account for every route and retain aliases, public sharing and SEO identity.

## Stage D — Verification and report
- Keep and rerun both deterministic suites; rely on the preview harness for build/typecheck results.
- Add a repeatable browser suite with explicit fixture-versus-integration labeling, screenshots and failure-state coverage.
- Test navigation, same-name dataset switching, cleaning/reload, filters, stale results, download/error states, keyboard interaction and browser history.
- Check all specified widths: 1440, 1280, 1024, 768, 390 and 320, plus light/dark and empty/populated states.
- Produce the completion report and updated acceptance matrix, listing actual passes, failures, blockers and unverified integrations. Do not claim full certification without required evidence.

## Technical safeguards
Preserve Slice 1/2 analysis context, account-scoped library, content fingerprints, raw/cleaned scope, retention limits, asynchronous generation guards and dashboard filters. No new backend, schemas, raw-data uploads, AI provider changes, automatic AI calls, billing changes or paid AI testing.

The application uses Firebase authentication; an injected Cloud session does not sign into that workflow. Verify available public/local flows, and explicitly report real authenticated saves, live connectors, live AI and paid reports as unverified unless legitimately exercised. Existing privacy-versus-cloud-save contradictions remain documented approval issues, not silently changed persistence.