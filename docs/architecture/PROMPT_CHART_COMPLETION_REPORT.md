# Prompt-based Chart & Dashboard — Completion report

## Delivered
- Dashboard Studio has prompt input, dataset search/selection, field/type/aggregation overrides, independent editable proposals, warnings, real-row previews, and manual recovery.
- Shared bounded definitions support 18 visual types, eight aggregations, nine filter operators, AND/OR, date grouping, sort/limits, formatting and tile sizing.
- Charts and KPIs execute the deterministic browser query engine; AI returns definitions only, never analytical values or SQL.
- Edit, duplicate, delete confirmation, reorder, named dashboards and save/reopen work per browser account and dataset. Existing data-grid editing remains available. Persistence failures are surfaced.
- AI planner requires verified Firebase identity and metadata-only input. It uses the existing data-agent action boundary. Valid output costs one credit; verified admin is exempt. Compare-and-set debit prevents concurrent balance overwrites. AI failures do not trigger application replay.

## Verification
- 29 tests passed across query-engine, studio-layout and studio-ai suites; 30 dataset-continuity and 12 local-analysis checks passed.
- Deno checked studioPlan including its auth dependencies. Fixed the typed signature buffer without changing verification semantics.
- Browser: manual line creation, filtering, editing measure, save/reload, duplicate/delete, named dashboards, 390px mobile layout; no page errors or horizontal overflow.
- Isolated intercepted-AI browser: response validation, invalid proposal rejection, explicit chart override, save; 503 preserves prompt and allows manual KPI recovery; metadata-only payload and two requests verified. This is not live AI verification.
- Existing data-agent deployed successfully. Live invalid bearer request returned 401 before inference. Preview build log reports build OK.

## Not certified / limitations
- Live Firebase-authenticated AI output, paid debit/ledger and admin exemption have not been exercised. No production account, payment or AI mutation was used in tests.
- Source dataset IDs supplied in metadata are not a server-authoritative tenant catalog. The handler never queries dataset rows; browser copies and definitions remain owner-scoped locally, not shared organizational storage.
- Existing browser dataset retention (up to 5,000 rows with disclosed partial copies) remains. This feature does not fix large-file truncation. IndexedDB/full-row storage remains a separate task.
- Multi-dataset relationships, organization/team cloud persistence, cross-filtering, drill-through and server dataset execution are not delivered here.
- Rate limiting uses the existing helper, whose database failure path is fail-open; full production security certification is not claimed.
- Credit debit and ledger insert are not one database transaction; ledger failure is logged. Concurrent losing requests can consume gateway inference without delivering output, so further atomic credit work remains.
- Data Explorer presentation is unchanged. Its shared query engine gained validated new operators/aggregations; prior query regressions pass.

## Reproduce local checks
`bun test scripts/studio-ai.test.ts scripts/studio-layout.test.ts scripts/query-engine.test.ts`

`bun scripts/verify-dataset-continuity.ts` and `bun scripts/verify-local-analysis.ts`

`python3 scripts/verify-studio.py` (local preview, isolated browser fixture; screenshots under /tmp/browser/studio)