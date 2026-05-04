## Goal

Turn the existing `PowerBIDashboard` module into a true Power BI–style interactive dashboard builder: free-form drag/drop canvas, full chart library, slicers, calculated fields, themes, templates, sharing, RBAC, persistence, and AI suggestions — responsive across mobile and desktop.

The project already has a strong base (`src/components/data-agent/PowerBIDashboard.tsx`, `powerbi/DraggableTile.tsx`, `TileEditor.tsx`, `AIDashboardEditor.tsx`, `IntentDashboardBuilder.tsx`, version history, predictive overlay, etc.) plus `shared_dashboards`, `feature_history`, and `user_session_state` tables. We will extend rather than rebuild.

---

## What changes

### 1. New true free-form canvas (replaces grid-only layout)

- Add `react-grid-layout` (resizable + draggable + responsive breakpoints) as the canvas engine.
- New component: `powerbi/DashboardCanvas.tsx` — wraps tiles in a `Responsive, WidthProvider` grid with breakpoints `lg/md/sm/xs`.
- Each tile stores `{x, y, w, h}` per breakpoint; persisted with the dashboard.
- Group/ungroup: multi-select tiles (shift-click) → "Group" creates a container tile holding children with shared filter scope.

### 2. Expanded visual library

Extend `DraggableTile` renderer (currently kpi/bar/line/pie/area/scatter/table) to add:

- Heatmap (reuse `CorrelationHeatmap` pattern)
- Stacked/grouped bar, horizontal bar
- Donut, treemap (recharts `Treemap`)
- Combo (bar+line), gauge, card with sparkline, funnel
- Slicer tile (categorical multi-select), date-range slicer, numeric range slider

### 3. Field well + chart formatting panel

New `powerbi/FieldWell.tsx` and `powerbi/FormatPanel.tsx` (right-side drawer):

- Field well: drag dataset columns into Axis / Legend / Values / Tooltip / Filters slots.
- Format panel tabs: General (title, background, border, shadow), Axes (labels, scale, format), Legend (position, visibility), Data colors (per series, palette picker), Data labels, Conditional formatting (rules → color), Tooltips.
- Live preview: every change calls `onTilesUpdate` immediately (already wired).

### 4. Filters & slicers (page-level + tile-level)

- New `powerbi/FilterBar.tsx` showing active page filters as chips.
- Filter scopes: tile / page / report. Stored in `dashboard.filters`.
- Date range picker (shadcn calendar in popover), multi-select dropdown, search filter, top-N filter.
- Cross-filtering: clicking a bar/slice highlights related tiles (event bus via React context `DashboardFilterContext`).

### 5. Calculated fields & measures

New `powerbi/CalculatedFieldEditor.tsx`:

- Simple formula DSL: `SUM(col)`, `AVG(col)`, `COUNT(col)`, `PCT(a, b)`, `GROWTH(col, period)`, `IF(cond, a, b)`, arithmetic `+ - * /`.
- Parser in `src/lib/formulaEngine.ts` (tokenize → AST → evaluate over rows). No `eval`.
- Calculated fields appear in the field list with a `fx` badge and can be used like any column.

### 6. Templates gallery

New `powerbi/TemplateGallery.tsx`:

- Pre-built templates: Sales Overview, Marketing Funnel, Finance KPI, Ops Health, Cohort Retention, Product Analytics, Executive Summary.
- Each template = JSON of tiles + filters + theme. Stored in `src/data/dashboardTemplates.ts`.
- "Use template" maps template fields to dataset columns via fuzzy match (already have `statisticsEngine` helpers).

### 7. AI chart suggestions

Already partly present (`IntentDashboardBuilder`, `AIDashboardEditor`). Add:

- `powerbi/SmartSuggestPanel.tsx`: scans selected columns (numeric/categorical/date) via `statisticsEngine` and recommends top 3 chart types client-side (no AI cost), with one-click "Add to canvas".
- Existing AI-edit prompt remains for natural language tweaks.

### 8. Themes

New `powerbi/ThemePicker.tsx`:

- Light / Dark / High contrast / Custom.
- Custom palette editor (5 brand colors + accent). Persisted on dashboard. Applied via CSS variables on canvas root.
- Reuse existing `useTheme` for app-level dark/light.

### 9. Save / Edit / Duplicate / Version

- New table `dashboards` (see Database section). Saves: name, description, tiles, filters, theme, layout per breakpoint, owner, role.
- Toolbar buttons: Save, Save As, Duplicate, Rename, Delete, Version History (reuse `DashboardVersionHistory`).
- Autosave every 30s to `feature_history` (already used).

### 10. Export & share

- PDF: extend `usePdfExport` to capture canvas via `html2canvas` page-by-page.
- PNG: `html-to-image` on the canvas root.
- CSV: per-tile export (aggregated tile data → CSV via `papaparse`).
- Share link: reuse `shared_dashboards` + `share-dashboard` edge function. Add password and expiry options in `ShareDashboardButton` (already exists — wire to new dashboard model).

### 11. Role-based access control (RBAC)

- New table `dashboard_collaborators` (`dashboard_id`, `user_id`, `role` enum `viewer|editor|owner`).
- `app_role` enum + `user_roles` table (per security guidelines) for global roles `admin|user`.
- `has_role(_user_id, _role)` security definer function.
- RLS on `dashboards`: select if owner OR collaborator OR admin; update if owner OR editor; delete if owner OR admin.
- UI: "Share" dialog gets a "People" tab to add collaborators by email and pick role.

### 12. Performance for large datasets

- Use existing Web Worker CSV parser for ingestion.
- Per-tile data sampling: aggregate on the worker, return only render-ready arrays (max ~2k points per chart).
- Memoize tile data with `useMemo` keyed on `(datasetId, filters, fieldWell, calcFieldsHash)`.
- Lazy-load heavy tiles via `IntersectionObserver` (only render when scrolled into view).
- React Query cache for dataset rows.

### 13. Responsive UX

- `react-grid-layout` breakpoints; mobile (`xs`) collapses tiles to 1-column stack.
- Right format drawer becomes bottom `Sheet` on `<md`.
- Toolbar collapses into overflow menu on mobile (reuse `MobileBottomNav` patterns).
- Touch-friendly drag handles on tiles.

### 14. Clean BI UX polish

- Top toolbar: dataset picker, page tabs, undo/redo (reuse `useRollback`), filter pill bar, theme, save, share, export, AI.
- Left rail: Datasets → Fields → Visualizations → Templates.
- Right rail: Field well + Format panel.
- Center: canvas with snapping grid + ruler.
- Status bar: last saved, row count, render time.

---

## Database (migration)

```sql
-- Roles (per security policy)
create type public.app_role as enum ('admin','user');
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  role app_role not null,
  unique(user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_uid text, _role app_role)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.user_roles where user_id=_uid and role=_role)
$$;

-- Dashboards
create table public.dashboards (
  id uuid primary key default gen_random_uuid(),
  user_id text not null,
  name text not null,
  description text,
  dataset_id uuid,
  tiles jsonb not null default '[]',
  layout jsonb not null default '{}',
  filters jsonb not null default '[]',
  theme jsonb not null default '{}',
  calculated_fields jsonb not null default '[]',
  is_template boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
alter table public.dashboards enable row level security;

create table public.dashboard_collaborators (
  dashboard_id uuid references public.dashboards(id) on delete cascade,
  user_id text not null,
  role text not null check (role in ('viewer','editor','owner')),
  primary key (dashboard_id, user_id)
);
alter table public.dashboard_collaborators enable row level security;

-- RLS via helper
create or replace function public.can_access_dashboard(_dash uuid, _uid text)
returns boolean language sql stable security definer set search_path=public as $$
  select exists(select 1 from public.dashboards where id=_dash and user_id=_uid)
      or exists(select 1 from public.dashboard_collaborators where dashboard_id=_dash and user_id=_uid)
      or public.has_role(_uid,'admin')
$$;
```

Plus owner/editor/admin policies for select/insert/update/delete.

---

## File map

```
src/components/data-agent/powerbi/
  DashboardCanvas.tsx         (new — react-grid-layout)
  FieldWell.tsx               (new)
  FormatPanel.tsx             (new)
  FilterBar.tsx               (new)
  CalculatedFieldEditor.tsx   (new)
  TemplateGallery.tsx         (new)
  ThemePicker.tsx             (new)
  SmartSuggestPanel.tsx       (new)
  visuals/                    (new — Heatmap, Treemap, Funnel, Gauge, Combo, Slicer, DateSlicer)
  DraggableTile.tsx           (extend with new chart types)
  TileEditor.tsx              (wire to FormatPanel)
src/lib/
  formulaEngine.ts            (new — calculated field parser)
  dashboardTemplates.ts       (new — preset configs)
src/hooks/
  useDashboardFilters.tsx     (new — context + cross-filter)
  useDashboards.tsx           (new — CRUD via supabase)
  useDashboardRBAC.tsx        (new)
src/components/data-agent/PowerBIDashboard.tsx  (refactor to use canvas + rails)
src/pages/Dashboards.tsx      (new — list/manage saved dashboards)
supabase/migrations/...        (tables + RLS above)
```

---

## Dependencies to add

- `react-grid-layout` + `@types/react-grid-layout`
- `html-to-image` (PNG export)
- `papaparse` (already may be present; CSV export)
- No new AI keys needed (uses existing Lovable AI Gateway).

---

## Out of scope (this iteration)

- Native DAX engine (we ship a small formula DSL instead).
- Q&A natural-language visual generation beyond existing `AIDashboardEditor`.
- Row-level security inside data (only dashboard-level RBAC).

---

## Acceptance checklist

- Drag tiles freely, resize from any corner, snap to grid, mobile collapses to stack.
- Add chart → pick dataset/fields → format → see live preview.
- Slicers cross-filter the page; date range works.
- Calculated field `GROWTH(revenue, "month")` usable in any tile.
- Save dashboard, reopen, duplicate, share by link with password + expiry, invite collaborator as viewer/editor.
- Export PDF/PNG/CSV.
- Switch theme + custom palette persists.
- 100k-row dataset still renders <2s per tile (sampled + worker-aggregated).  
  
Build a Power BI–like interactive dashboard module inside the application.
  Allow users to manually create dashboards by selecting datasets, fields, and chart types.
  Provide drag-and-drop functionality for charts, tables, KPIs, and filters.
  Support multiple visualization types: bar, line, pie, area, scatter, heatmap, and data tables.
  Enable users to customize axes, labels, colors, legends, and chart formatting.
  Include filtering options such as slicers, date ranges, and multi-select filters.
  Allow calculated fields and basic formulas (sum, avg, count, percentage, growth rate).
  Provide real-time preview of dashboard updates when users modify configurations.
  Enable resizing, repositioning, and grouping of visual components.
  Support saving, editing, and duplicating dashboards.
  Add export options (PDF, image, CSV) and shareable dashboard links.
  Include theme options (light/dark, custom color palettes).
  Ensure responsiveness for both mobile and desktop layouts.
  Optimize performance for large datasets with lazy loading or caching.
  Provide pre-built templates for quick dashboard creation.
  Include AI suggestions for best chart types based on selected data.
  Ensure clean UI/UX similar to modern BI tools like Power BI.
  Add role-based access control for dashboards.
  Maintain fast rendering and smooth interactions.