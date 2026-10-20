# Slice 2 — pre-change dataset ownership map

Source inspection, 20 October 2026. No paid AI evaluations or production writes used.

| Consumer | Source before change | Verified defect |
|---|---|---|
| Data Agent | React dataset; browser library on mount (`DataAgent.tsx:185–284`) | Cleaning not persisted; uploads omit original count; switch only clears pipeline results |
| Upload | `save-dataset` then local library (`DataUpload.tsx:160–185`) | Cloud already receives retained raw rows; local save failure silently ignored |
| Analytics | local active dataset; native storage listener (`AnalyticsShell.tsx:62–85`) | Same-tab writes do not emit native storage event; reads raw rows only |
| Decision Feed | one-time legacy mirror (`DecisionFeed.tsx:90–113`) | Stale snapshot; analysis failure presented as sample success |
| Data chat | props; conversation lookup by name (`DataChat.tsx:130–194`) | Same-name histories cannot prove dataset identity/version |
| Global assistant | session mirror (`SpaceAgentWidget.tsx:44–69`) | Upload-only context update; stale conversation after switch |
| Reports | props; weak length hash (`ReportGenerator.tsx:202–214`) | Same-length changes collide; AI prefix and local-stat scope differ |
| Dashboard Builder | cloud metadata and lazy rows (`Dashboards.tsx:84–131`) | ID-only row cache; out-of-order fetches; separate source from local cleaning |
| Live Connectors | load_dataset response (`LiveConnectors.tsx:297–315`) | Original count omitted by frontend; response availability must be checked |
| Insight memory | browser name-keyed (`insightMemory.ts:38–73`) | Different content/account can reuse findings |
| Feature history | local name-key and cloud history (`useFeatureHistory.tsx`) | Historical snapshot provenance absent; not safe as current result |
| Persistent state | cloud by user/key (`usePersistentState.tsx:21–100`) | Old state and pending save can survive user transition |

## Compatibility and privacy boundaries

Existing cloud uploads already send retained rows; this contradicts the broad browser-only marketing claim. Slice 2 does not add cloud uploads, change retention, or change public-sharing contracts. Cleaning is stored only in the account-scoped browser library; cloud copies remain independently identified. Unattributed legacy browser data must not be adopted into the next signed-in account. Historical records without version evidence remain history, not current findings.

## Baseline

Git status was clean. Preview build log: build OK. All 12 existing local-analysis checks passed. Source verification found remaining Slice 1 limitations: privacy pipeline sends five example rows but server counts them as the entire source; cache fingerprint reads truncated first/last rows only. Manual builds/typechecks are not run because the preview harness owns these checks. These are not evidence of deployed integration certification.