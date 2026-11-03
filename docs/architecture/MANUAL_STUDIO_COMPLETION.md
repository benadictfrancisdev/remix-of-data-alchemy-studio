# Manual Dashboard Studio delivery

## Delivered in the preview
- No-AI Add visualization entry point replaces Studio’s AI-first toolbar. Existing AI components and server integrations are preserved, but not imported by this workflow.
- Three-panel manual builder: dataset and searchable real fields; live preview; chart properties. Preview debounces edits by 180ms, clears stale output during updates, and validates before save.
- All 18 existing visual types remain selectable, including configurable KPI/statistical cards. Text SUM and incompatible numeric charts are rejected. Scatter/bubble retain individual observations; histogram filters once; waterfall rejects value-order sorting.
- Exact employee field binding and searchable multi-select IDs with optional name/department/designation/status from actual rows. No name joins, normalization or duplicate-producing joins. Clearing restores retained-copy totals.
- Saved dashboard filters apply to charts, KPI cards, statistics and records for their bound dataset. Employee selection AND other filters (explicit AND/OR) is shown. Missing field bindings return no matches instead of unfiltered data.
- Per-tile source selection uses only available account-scoped browser datasets. Other datasets do not inherit guessed employee relationships. Saved definitions preserve their actual source.
- Supporting-record button and line/bar/area/pie category interactions use chart filter/bucket semantics. Search, 50-row pages and CSV export operate on the retained copy; formula-prefixed CSV values are escaped. Histogram record action shows all filtered observations rather than pretending a bin is a category.
- Edit/reorder/duplicate/delete/save/reopen preserved; employee/global filters persist by owner+dataset+dashboard. Cell edits preserve string identifiers and leading zeros.

## Files
New: `studioFilters.ts`, `ManualVisualBuilder.tsx`, `DashboardFilters.tsx`, `SupportingRecords.tsx`, `manual-studio.test.ts`, `verify-manual-studio.py`.

Modified: `DashboardStudio.tsx`, `VisualEditor.tsx`, `VisualChart.tsx`, `studioLayout.ts`, `studioDashboards.ts`; `queryEngine.ts` exposes existing filter/bucket functions and replaces spread-based MIN with a reduction. Data Explorer UI and AI backend files are unchanged.

## Verification
45 Bun tests passed: existing query/studio/AI-schema regressions plus 16 manual cases. Independent expected values: month totals 150/230; all sales 380; EMP001 300; EMP001+EMP002 350; profit months 30/55. All matched exactly. 30 continuity and 12 analysis checks passed.

Isolated browser flow at 1280px and 390px: manual line live preview → KPI 380 → EMP001 300 → reload → matching supporting records/export → clear 380 → edit bar/profit/reload → empty filter state. AI requests blocked throughout; zero data-agent calls and no page errors. Preview build OK. No paid AI, production write, migration or deploy.

## Remaining failures / not certified
This is **not complete full-spec certification**.
- Full-file/large-data server aggregation, server pagination and organization dataset catalog are not implemented. Ingestion already samples files; adding a query endpoint would not restore omitted rows. Existing raw-data privacy/storage compatibility must be resolved before changing that pipeline.
- No approved relationship registry exists, so employee filters do not cross datasets. No fabricated joins or employee performance metrics were added.
- KPI comparisons, targets and calculated ratios with validated denominators remain undelivered. Existing percentages use percentage-point display, explicitly disclosed, not invented ratios.
- Authenticated organization/role and sensitive-column export restrictions are not certified; record view/export is limited to account-local browser copies. No new cloud access path was introduced.
- Server concurrency/load benchmarks, full tenant isolation integration tests and paginated large-data analysis remain unverified. Current browser calculations cover retained rows only.
- Preview debouncing and memoized chart calculations reduce repeated rendering, but are not evidence of large-file capacity.

## Reproduce
`bun test scripts/manual-studio.test.ts scripts/studio-layout.test.ts scripts/query-engine.test.ts scripts/studio-ai.test.ts`

`python3 scripts/verify-manual-studio.py` (local preview, isolated fixture, screenshots in /tmp/browser/manual-studio)