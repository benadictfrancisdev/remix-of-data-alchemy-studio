# Architecture rules

- Dataset continuity uses the existing browser library, scoped to the Firebase account and a same-tab change subscription; this prevents cross-user reuse without introducing another state store.
- The browser library stores rows column-packed, never mirrors full rows into other keys, and on quota failure evicts oldest datasets (reported) then trims to a disclosed sample; this keeps new uploads from failing behind older sample data.
- Dataset identity includes a retained-content fingerprint and raw/cleaned scope; name-only history is historical, not proof of current analytical context.
- Cleaning persists only in the account's browser copy; existing cloud upload and sharing semantics remain unchanged until privacy compatibility is approved.
- Demo-mode file imports follow the browser-only sample path with local identifiers; signed-in normal-mode cloud saves remain unchanged, preventing guest uploads and incompatible cloud references.
- Cloud dashboard datasets are lazy-loaded without an ID-only row cache and guarded by selection generation; this prevents stale out-of-order results.
- Dashboard restoration preserves saved filters; browser-only sources cannot be saved as cloud dataset references, avoiding new uploads or incompatible identifiers.
- Use pure analysis-context helpers and deterministic Bun checks for dataset ownership/scope rules; no paid AI or production mutations in regression tests.
- Product routes share a route-level workspace shell and authoritative navigation definition; page-local navigation is contextual, preventing duplicate primary navigation and mobile omissions.
- Data Agent panel destinations share one definition and URL selection state; preserve direct links and browser history while keeping account/context remount guards.
- Browser UI certification uses isolated account-scoped fixtures and intercepts cloud operations; report live integration verification separately to avoid production mutations.
- The shared Logo and homepage render the same "S" brand mark supplied as a rasterized image asset (not an inline SVG component); browser icons come from the same artwork so brand assets stay consistent.
- Homepage measurement and sample side-panel motion use CSS/SVG and the shared motion preference, with no AI or cloud calls; keep the monogram stationary and product tables/charts workspace-scoped to avoid altering data or credit behavior.
- Public routes get build-time static head tags from `seo/route-meta.json` (checked against the sitemap by `scripts/check-route-meta.ts`); non-JS social/search crawlers never run React, so add new public pages there too.
- Data Explorer and plain-English questions compile to one validated `QueryPlan` executed by the pure `src/lib/queryEngine.ts` (tested in `scripts/query-engine.test.ts`); keeps numbers deterministic and avoids AI token spend.
- Workspace routes switch the whole document to the light token set via the `sf-light-workspace` html class set by WorkspaceShell; marketing pages stay on the dark tokens without per-component colour overrides.
- Dashboard Studio tiles are QueryPlan-backed specs computed by `src/lib/studioLayout.ts` (tested in `scripts/studio-layout.test.ts`) and stored per account+dataset in the browser; grid edits save through the browser dataset library so every page sees the same edited rows.
