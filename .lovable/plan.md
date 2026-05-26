
## Problem

The Share button on the Analytics page (DataAgent) and Decision Feed currently uses `ShareLinkButton`, which only shares `window.location.href`. Recipients land on a route that requires the original user's session and data — they see the empty app, not the report.

We already have the right plumbing: `ShareDashboardButton` + the `share-dashboard` edge function + the public `/shared/:token` viewer (`SharedDashboard.tsx`), which renders a snapshot (`{ tiles, data, insights, summary, dataset_name }`). We just aren't using it from those two pages.

## Fix

Replace `ShareLinkButton` with a snapshot-based share on the surfaces where there is actual output to share, while keeping `ShareLinkButton` as a fallback for plain marketing links.

### 1. Analytics share (`src/pages/DataAgent.tsx`, line ~389)

Swap `ShareLinkButton` for `ShareDashboardButton`. Build the snapshot from current state:

- `dataset_name`: `dataset.name`
- `data`: a sampled slice of `dataset.rawData` (cap at e.g. 2,000 rows so the JSON snapshot stays small)
- `columns`: `dataset.columns`
- `tiles`: derive from the analytics view that's currently rendered (KPI cards + the active charts). Reuse the same `tiles` shape `SharedDashboard.renderTile` expects (`kpi | bar | line | pie | area | scatter`).
- `insights`: pull from whatever auto-insights / AI summary the page has produced (if none yet, omit).
- `summary`: short one-liner.

If the user hasn't generated insights yet, still allow sharing — the viewer already handles the "no tiles" case.

### 2. Decision Feed share (`src/pages/DecisionFeed.tsx`)

Two share buttons exist (page-level around line 188, per-decision around line 309).

- **Page-level**: replace with `ShareDashboardButton`. Snapshot:
  - `title`: `"Decision Feed — Forge Score {result.forgeScore}"`
  - `insights`: top decisions mapped to one-line strings (`"{problem} → {action} ({impact})"`)
  - `tiles`: one KPI tile for the Forge Score, plus one KPI per top-3 decision impactValue
  - `summary`: `result.scoreSummary`
- **Per-decision**: keep `ShareLinkButton` (single decision is fine as a deep link with title/text for social cards), but make it point to a stable `/shared/:token` once the page-level share exists in the same session — simplest is to leave it as a link-only share for now.

### 3. Small viewer polish (`SharedDashboard.tsx`)

No schema change needed — the snapshot shape already matches. Just confirm `summary` is rendered (currently it isn't); add a one-line render above the insights card if `snap.summary` exists.

### 4. Keep `ShareLinkButton`

Still used for pure marketing surfaces (e.g. landing CTAs) where there's no snapshot. No removal.

## Files touched

- `src/pages/DataAgent.tsx` — swap share component, build analytics snapshot
- `src/pages/DecisionFeed.tsx` — swap page-level share component, build decisions snapshot
- `src/pages/SharedDashboard.tsx` — render optional `snapshot.summary`
- (no DB / edge-function changes — `share-dashboard` already accepts arbitrary snapshot JSON)

## Out of scope

- No new tables, RLS, or edge functions.
- Per-decision share stays as link-only (changing it to per-row snapshots would multiply share rows; can do later if you want).
- Snapshot size cap is a soft 2,000-row sample to keep `shared_dashboards.snapshot` JSON reasonable.
