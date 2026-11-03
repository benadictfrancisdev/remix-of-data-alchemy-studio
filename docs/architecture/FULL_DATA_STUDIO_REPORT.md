# Full-data and cross-dataset Studio fix

## Implemented
- CSV imports stream chunks to IndexedDB with parser backpressure; JSON/Excel/PDF extracted rows are saved fully before compact-preview handoff. Every full dataset is owner-scoped, chunked at 2,000 rows, versioned and committed atomically; failed replacement retains the previous committed copy.
- Existing localStorage dataset library remains a compact preview for existing consumers. Dashboard Studio loads the full durable browser copy instead of interpreting that preview as the full file. No raw-data cloud expansion or AI invocation.
- Studio provides Load / restore full source file for older sampled copies. Reuses the existing dataset ID so charts reconnect. Missing historical rows cannot be reconstructed without the original file.
- Studio data edits save the full raw or cleaned browser scope separately; cleaned copies are not substituted with cloud raw rows.
- Explicit Employee dataset links let users select the target dataset and identifier field, validate exact overlap, then persist the mapping with dashboard filters. Name fields are rejected. Duplicate IDs use a semi-join, not a record-expanding join. Missing fields/source, invalid relationships and known partial copies fail closed.
- Employee choices and source filters restrict eligible IDs across linked charts, KPIs and supporting records. Target date/department fields are not guessed; source date/department constraints filter the eligible employee set, not target transaction dates. Unlinked datasets remain independent.

## Verified
- 54 tests across five Bun suites; full-row storage, aborted replacement, account separation, exact identifiers, duplicate-safe propagation, missing links, partial copy rejection, and existing analytics regressions.
- Browser ordinary demo upload: 12,001 CSV rows including final row and exact leading-zero ID; 6,300 rows across three Excel sheets; compact previews remain <=2,000 rows; no cloud save or AI requests.
- Studio recovery: 12,001 CSV rows -> full revenue 72,018,001 -> reload. Employee source linked to Sales via explicit employee_id/staff_code -> ID 001 revenue 36,012,001 -> reload -> 6,001 matching records with 50-row record pages -> clear restores full total. Verified exact expected numbers and no page errors.
- No production mutation, new cloud endpoint, migration or deployment.

## Limits stated explicitly
- Full-data means browser-local Studio data, not full cloud storage or server-side aggregation. Existing normal-mode cloud save semantics still use compact rows. Signed-in cloud-save integration was not tested.
- Studio currently hydrates full arrays into memory. Chunked CSV ingestion avoids full upload arrays, but visualization computation is not yet bounded-memory or server-based; 500MB files/concurrency are not certified. JSON/Excel parsing and multi-file merge still materialize rows.
- Old missing rows require original-file re-import. Existing cleaned partial copies require full-scope restoration/editing, not invented rows.
- Organization sharing/roles and sensitive-column cloud exports remain outside this local-account fix. Browser storage can still run out; errors are shown, never silently halve the durable full copy.
- Existing library retains at most eight preview entries; full-copy storage is not an unlimited dataset catalog.

## Files
Added `fullDatasetStore.ts`, `useFullStudioLibrary.ts`, `EmployeeLinks.tsx`, `full-studio.test.ts`, and isolated full-upload/full-Studio verification scripts. Updated upload, Studio, manual preview, filter helpers and architecture rules. Existing AI functions unchanged.