# Fix toolbar scroll + restore "Share as image"

## What's wrong

1. **Toolbar scrolls sideways.** `src/pages/DataAgent.tsx` (line 353) wraps the dataset selector + Add / Clear / Share buttons in a container with `overflow-x-auto`. On the 1020px viewport the row exceeds available width, so it shows a horizontal scrollbar — the unprofessional look in your screenshot.
2. **"Share as image" disappeared.** The new floating action bar lives at `fixed top-4 right-4 z-40`. On `/data-agent` the navbar sits on top of it, so on this page the button is hidden behind nav chrome. The inline toolbar on Data Agent currently only has the dashboard-link Share, not the image-export Share.

## Fix

### 1. DataAgent toolbar — no more horizontal scroll
In `src/pages/DataAgent.tsx` (around line 353):
- Remove `overflow-x-auto scrollbar-thin` and the `-mx-1 px-1` hack.
- Let the row wrap cleanly: `flex flex-wrap items-center justify-end gap-2 w-full sm:w-auto`.
- Tighten the Select trigger (`min-w-[120px] max-w-[200px]`) so it doesn't dominate the row.
- Compact every action to `h-8 px-2.5 text-xs` so Add / Clear / Share / Share-as-image fit on one line at ≥1024px and wrap to two tidy rows below that.

### 2. Restore "Share as image" inline
- Add an inline `UniversalShareButton floating={false}` directly into the Data Agent toolbar, next to the existing `ShareDashboardButton`.
- It captures the current module (`[data-share-root]` is already set on `<main>`) and exports a branded PNG with one click — no FAB needed.

### 3. Floating bar — keep it, but stop it colliding with the navbar
- Lower it to `top-20` (below the 64px navbar) so it stays visible on pages that don't have their own toolbar (Dashboards, Decision Feed, etc.).
- Hide the floating bar entirely on `/data-agent` (and `/auth`, `/privacy`, `/terms` as today) — Data Agent now owns its inline toolbar, so the floating one would be a duplicate.

### 4. Polish pass
- Make the inline toolbar buttons share one consistent shape (`rounded-full`, `h-8`, icon + label) so Add / Clear / Share / Share-as-image read as a single cohesive control strip — matches the SaaS look in your reference shot, minus the scrollbar.

## Files touched

```text
src/pages/DataAgent.tsx                 — toolbar layout, inline share-as-image
src/App.tsx                             — hide floating bar on /data-agent, top-20
src/components/sharing/UniversalShareButton.tsx — minor: respect h-8 sizing in inline mode
```

No business logic, no data model, no edge function changes. Pure presentation fix.
