# Architecture rules

- Dataset continuity uses the existing browser library, scoped to the Firebase account and a same-tab change subscription; this prevents cross-user reuse without introducing another state store.
- Dataset identity includes a retained-content fingerprint and raw/cleaned scope; name-only history is historical, not proof of current analytical context.
- Cleaning persists only in the account's browser copy; existing cloud upload and sharing semantics remain unchanged until privacy compatibility is approved.
- Cloud dashboard datasets are lazy-loaded without an ID-only row cache and guarded by selection generation; this prevents stale out-of-order results.
- Use pure analysis-context helpers and deterministic Bun checks for dataset ownership/scope rules; no paid AI or production mutations in regression tests.