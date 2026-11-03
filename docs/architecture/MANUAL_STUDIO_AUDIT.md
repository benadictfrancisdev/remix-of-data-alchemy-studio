# Manual Dashboard Studio audit

## Confirmed frontend causes
- `DashboardStudio.tsx` funnels full configuration into a narrow dialog, emphasizes Create with AI and offers only five quick types. All saved tiles recompute when unrelated page state changes.
- `VisualEditor.tsx` has no searchable field inventory or global dashboard filters. Filter values are typed manually. Employee identifier values have no dedicated exact-value selection.
- `VisualChart.tsx` has no supporting-record interaction. Scatter groups X values instead of showing source observations. Waterfall relies on generic query sorting instead of explicit sequence ordering.
- `studioLayout.ts` uses the shared query engine, but histograms repeatedly execute a per-record query. Saved local definitions have no shared dashboard filter state.
- `queryEngine.ts` equality/list filters are case-insensitive; employee IDs require exact matching without normalizing leading zeros. Dataset rows remain a disclosed retained browser copy.

## Preservation and boundaries
Data Explorer presentation, Firebase authentication, existing AI handlers and cloud upload semantics stay unchanged. This request must produce no AI calls. Raw browser data must not be uploaded for a new query service. Cross-dataset employee propagation requires an approved semantic mapping; no name-based or guessed joins will be introduced. Cloud/server query viability is being audited separately.

## Confirmed ingestion and cloud boundaries
- `streamingParser.ts` CSV reservoir retains up to 2,000 rows; `DataUpload.tsx` samples JSON/Excel and persists retained rows with original counts. `datasetLibrary.ts` independently caps browser retention at 5,000. A backend query cannot recover discarded rows.
- `save-dataset/index.ts` currently stores supplied raw rows under verified Firebase user identity. This differs from the broad browser-only privacy claim; this request does not silently expand that storage or change consent semantics.
- `joinEngine.ts` has heuristic suggestions and duplicate-expanding joins, not an approved employee relationship registry. Those joins are not used for dashboard employee propagation.
- No new database operations or backend deployment were performed. Server aggregation requires a full-data/provenance and authorized storage decision first; current preview results are explicitly retained-copy results.