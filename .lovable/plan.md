# Astra-inspired enterprise refinement

## What already exists

The Singularity dark system is live: tokens (#05060A / #0A0F1E / #10182C, amber + blue accents, hairline borders), Space Grotesk + Manrope + JetBrains Mono, the lazy WebGL hero with poster fallback, the six-module constellation, benchmark tables, pricing orbit frame, ambient marketing background, and reduced-motion fallbacks. All 45 routes are wired and the shell, auth and product pages already inherit the dark palette.

So this is not a rebuild. It is a refinement pass that closes the gaps between what is on screen today and the Astra reference: more restraint, more air, one clear focal moment, and a properly documented primitive layer.

## Gaps to close

1. **No named primitive layer.** Styling lives in `index.css` classes and ad-hoc Tailwind across pages. There is no shared set of layout, surface, metric, table, or state components, so pages drift.
2. **Hero is a conventional stacked hero.** Copy sits in a left column over the canvas. Astra's composition is environmental: the wordmark behaves as part of the scene, supporting copy is small and set aside, one CTA leads.
3. **Feedback states are inconsistent.** `StateView` exists but most pages roll their own spinners and empty blocks.
4. **Tables are inconsistent.** Some use the shadcn table, some raw `<table>`, numeric columns are not consistently monospace or right-aligned.
5. **Density hierarchy is uneven.** Some marketing sections are cramped; some product screens carry leftover decorative ambience.
6. **Charts** still use mixed palettes rather than the cool/warm/neutral scale.

## Work

### 1. Primitive layer (`src/components/spaceforge/`)
Thin, presentational-only wrappers, no data fetching, no entitlement logic:
`Section`, `Container`, `DisplayText`, `Heading`, `Surface`, `Panel`, `Metric`, `DataBlock`, `DataTable`, `Badge`, `Tabs`, `CommandBar`, `EmptyState`, `LoadingState`, `ErrorState`, `LockedState`, `Orbit`, `Constellation`.
Buttons and icon buttons keep the existing shadcn `button.tsx` variants — no duplicate. `DataTable` wraps the existing `ui/table.tsx` with sorting, hover, selection, numeric alignment, monospace numerals, and the four states.

### 2. Hero recomposition
Keep the existing scene, fallbacks and performance gating exactly as is. Change only the layout: oversized thin wordmark treated as environment, the singularity centered/offset against it, one short supporting line, one primary CTA plus one quiet secondary, and the trust strip reduced to a hairline monospace row.

### 3. Spacing and restraint pass
Apply the 8→160px scale to marketing sections, widen section rhythm, remove leftover glow and duplicated card styling, and cut any decorative ambience still sitting behind live data.

### 4. Pricing matrix
Keep every plan, limit, entitlement and checkout path untouched. Rework the comparison table into a single dense credible matrix with grouped rows (usage, features, AI, data, reporting, integrations, support, security, administration), monospace numeric limits, sticky header, and horizontal scroll on small screens.

### 5. Product, admin and dashboard surfaces
Route the events shell, analytics hub, dashboards, decision feed and data agent through the new primitives so density and controls match. Mission-control feel: flat elevated surfaces, hairline separators, compact controls, no motion behind data.

### 6. States, charts, responsive, accessibility
Replace ad-hoc spinners and empty blocks with the shared states. Normalize chart colors to the cool/warm/neutral scale via existing chart config. Verify 320 / 375 / 768 / 1280 / 1920 for overflow and overlap, keyboard flow, focus rings, contrast, and reduced motion.

## Constraints

Auth, RBAC, tenant isolation, subscription entitlements, usage limits, API contracts and edge functions are untouched. No new plan or entitlement definitions. No new dependencies. Restricted features keep their existing locked behavior, rendered through a consistent locked state.

## Order

Primitives → hero → marketing restraint pass → pricing matrix → product/admin surfaces → states and charts → responsive, accessibility and regression checks across every route.

At the end you get a route-by-route checklist with what was verified, what regressed, and what is still open.
