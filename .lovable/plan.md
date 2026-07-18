
# Layer 1 — Universal Event Engine

Foundation module for the SpaceForge Enterprise Intelligence Platform. Every future AI layer (Journey, Knowledge Graph, Prediction, Decision, Simulation, Memory, Agents) will read from this engine. This plan delivers the schema, backend surface, IA, design system, and 8 production pages — no placeholders, no fake analytics.

---

## 1. Information Architecture

New enterprise shell mounted at `/app/events/*`, separate from the current marketing + `/data-agent` workspace so it can grow into the full Enterprise OS without regressions.

```text
/app/events
├── /                     Dashboard (KPIs + live pulse)
├── /explorer             Event Explorer (table + timeline toggle)
├── /explorer/:eventId    Event Details drawer/page
├── /sources              Data Sources (list + health)
├── /sources/:id          Source detail + config + logs
├── /sources/new          Connect new source wizard
├── /monitoring           Real-time monitoring + alerts
├── /search               Global + semantic search results
├── /analytics            Event analytics (by source/type/time)
└── /settings             Tenant, org, RBAC, retention, API keys
```

Shell chrome: left rail nav (collapsible), top bar with global command palette (⌘K), tenant/org switcher, notifications, profile. Breadcrumbs on every inner page. Empty / loading / error / permission / success states standardized via `<StateView/>`.

---

## 2. Database Schema (normalized, multi-tenant, enterprise scale)

New migration adds the Event Engine core. All tables carry `tenant_id` + `organization_id` for row-level isolation; RLS + GRANTs written per project rules.

```text
tenants(id, name, slug, plan, created_at)
organizations(id, tenant_id, name, slug, settings jsonb)
org_members(org_id, user_id text, role)     -- RBAC binding

source_systems(id, tenant_id, org_id, kind, name, config jsonb,
               status, last_sync_at, latency_ms, error_count, health_score)
   -- kind ∈ erp|crm|finance|hrms|pos|marketing|iot|api|csv|excel|sql|
   --        mongodb|postgres|webhook

event_types(id, tenant_id, key, display_name, category, schema jsonb)
entities(id, tenant_id, org_id, entity_type, external_id, attributes jsonb)
   -- entity_type ∈ invoice|order|payment|customer|ticket|device|campaign|...

events(
  id uuid pk,
  tenant_id, org_id,
  event_type_id, entity_id, source_id,
  occurred_at timestamptz, ingested_at timestamptz,
  status,           -- pending|processing|processed|failed|skipped
  severity,         -- info|warn|error|critical
  actor jsonb,      -- {type,id,name}
  correlation_id uuid,
  parent_event_id uuid,
  confidence numeric,
  business_context jsonb,
  metadata jsonb,
  payload_hash text
)
event_tags(event_id, tag)
event_relations(from_event, to_event, relation) -- caused|followed|retried|split
processing_history(id, event_id, stage, status, latency_ms, message, at)
audit_log(id, tenant_id, actor, action, target_type, target_id, diff jsonb, at)
processing_queue(id, event_id, priority, attempts, next_run_at, locked_by)
saved_views(id, user_id text, scope, name, filters jsonb, columns jsonb)
alerts(id, tenant_id, name, query jsonb, threshold jsonb, channels jsonb, enabled)
```

Indexes: `events(tenant_id, occurred_at desc)`, `events(entity_id)`, `events(correlation_id)`, `events(status)`, GIN on `metadata` + `business_context`, `event_tags(tag)`. Partitioning strategy documented (monthly range on `occurred_at`) — enabled at scale, safe defaults now.

Security: RLS on every table keyed to `tenant_id`/`org_id` via `has_org_access(uid, org)` security-definer function. Roles stored in `user_roles` per project standard (never on profile). Full `audit_log` writes for source config, RBAC change, saved view share, alert edit.

---

## 3. Backend Surface (edge functions, additive)

- `events-ingest` — POST batch, validates against `event_types.schema`, dedupes on `payload_hash`, enqueues into `processing_queue`, returns per-item accept/reject.
- `events-query` — server-side filter/sort/paginate + facets for Explorer (keyset pagination, ≤100 per page).
- `events-search` — text + semantic (embedding column reserved, provider-agnostic) + NL → filter translator hook (stub now, wired to existing AI gateway later).
- `events-stats` — dashboard KPIs, EPS windows, health score aggregation. Cached via existing `ai_response_cache` pattern (5m TTL).
- `sources-manage` — CRUD + test-connection + trigger-sync; reuses existing connector encryption pattern.
- `alerts-eval` — cron-driven (existing scheduler) evaluator; writes to notifications.

All follow the standard envelope `{success, data|error}` and Firebase auth via `invokeEdgeFunction`.

---

## 4. Design System (reusable, one language)

New folder `src/components/enterprise/` — pure UI primitives, zero business logic, all tokenized to `index.css`:

```text
enterprise/
├── shell/        AppShell, SideNav, TopBar, Breadcrumbs, TenantSwitcher
├── data/         DataTable (virtualized, column mgmt, saved views),
│                 FilterBar, FacetPanel, TimelineView, KeysetPager
├── metrics/      MetricCard, SparklineTile, HealthGauge, TrendDelta
├── feedback/     StateView (empty/loading/error/permission/success),
│                 Toast, InlineAlert, ProgressRing
├── overlays/     Drawer, Dialog, CommandPalette, Popover
├── inputs/       Input, Select, Combobox, DateRange, TagInput,
│                 SegmentedControl, Switch, Kbd
├── status/       StatusDot, SeverityBadge, ConnectorBadge
└── charts/       LineArea, StackedBar, Heatmap, Donut (recharts, lazy)
```

Rules: only semantic tokens (`--background`, `--foreground`, `--primary`, `--muted`, `--border`, plus new `--surface-1/2/3`, `--severity-{info,warn,error,critical}`). Dark + light equally polished. 8-pt spacing scale. Type scale: Display 32/40 · H1 24/32 · H2 20/28 · Body 14/22 · Mono 13/20 (Inter + JetBrains Mono). Focus rings, aria labels, keyboard shortcuts (`?` shows help).

---

## 5. Pages

Each page uses AppShell + StateView + design tokens. No fake data — empty states shown until real events ingested.

1. **Dashboard** — 10 metric cards (Total, Today, EPS, Sources, Quality, Failed, Streams, Storage, Avg Processing, Health), Live Activity pulse, Top Sources, Top Event Types, Failure feed. All powered by `events-stats`.
2. **Event Explorer** — virtualized DataTable (TanStack Virtual, already in project), column chooser, FilterBar (source/type/status/severity/date/tag/entity), Grouping, Saved Views (per-user, shareable), Bulk Ops (replay, tag, export), Timeline toggle, keyset pagination for 10M+ rows.
3. **Event Details** — drawer + deep-link page. Overview · Payload · Processing History · Related Events (correlation) · Audit Trail · Raw JSON. Copyable IDs, "Replay" and "Escalate" actions gated by RBAC.
4. **Timeline View** — chronological lane per entity/correlation, status transitions, dependency edges.
5. **Data Sources** — grid + list of 15 connector kinds, HealthGauge, last sync, EPS, errors. Detail: config editor, credential rotation, sync logs, test-connection.
6. **Monitoring** — live EPS chart, failing streams, alert board, on-call view; websocket-ready (Supabase Realtime channel `events-live`).
7. **Search** — one input, three modes (Exact · Filter DSL · Natural Language). Saved + recent searches. Server-driven facets.
8. **Analytics** — Events by Source, Type, Time; Processing latency percentiles; Error distribution; Entity distribution; Business activity trends. All queries hit `events-stats` — no client-side fabrication.
9. **Settings** — Tenant profile, Organizations, Members + Roles (RBAC matrix), Retention, API keys, Webhooks, Audit log viewer.

---

## 6. Frontend Architecture

- Routing: nested routes under `/app/events` lazy-loaded per page; each route ships its own suspense boundary + ErrorBoundary.
- State: TanStack Query for server state (already configured), Zustand slice `useEventShell` for shell UI (sidebar, palette, tenant/org). No prop drilling.
- Data access: `src/features/events/api/*` thin wrappers around edge functions; typed with generated `Database` types.
- Perf: virtualized tables, keyset pagination, request coalescing, `staleTime` 30s for lists / 5m for stats, lazy `recharts`, code-split per route, image-free UI.
- A11y: WCAG 2.2 AA, full keyboard nav, `role`/`aria-*` on all interactive primitives, reduced-motion support.
- i18n-ready: all strings from `src/features/events/i18n/en.ts`.

---

## 7. Folder Structure

```text
src/
├── app/                     shell entry, route tree for /app/events
├── components/enterprise/   design system (see §4)
├── features/events/
│   ├── api/                 edge function clients
│   ├── hooks/               useEvents, useEventStats, useSources...
│   ├── pages/               Dashboard, Explorer, Details, Timeline,
│   │                        Sources, Monitoring, Search, Analytics, Settings
│   ├── components/          page-scoped composites
│   ├── state/               zustand shell store, saved views
│   ├── types/               Event, Source, Alert, SavedView
│   └── i18n/
supabase/
├── migrations/…             Event Engine schema + RLS + GRANTs
└── functions/
    ├── events-ingest/
    ├── events-query/
    ├── events-search/
    ├── events-stats/
    ├── sources-manage/
    └── alerts-eval/
```

Existing `/data-agent` workspace is untouched — Layer 1 lives beside it and can absorb its features later.

---

## 8. Delivery Waves

- **Wave A — Foundation**: migration (schema + RLS + GRANTs), edge functions skeleton (ingest, query, stats), enterprise design system primitives, AppShell + routing, Dashboard + Explorer + Details (with real empty states).
- **Wave B — Sources & Monitoring**: Sources list/detail/wizard, sources-manage function, Monitoring page with Realtime channel, Alerts model + evaluator.
- **Wave C — Search, Analytics, Settings**: events-search (exact + filter DSL + NL hook), Analytics page, Settings (RBAC matrix, audit viewer, API keys, webhooks), saved views sharing.

Each wave ends with linter clean, RLS verified, empty/loading/error states demonstrated, and no regressions to existing routes.

---

## Open questions before build

1. **Scope of Wave A now**: ship Wave A end-to-end in one build turn, or do you want the migration + design system landed first so you can review tokens/schema before pages are built on them?
2. **Route root**: `/app/events` as proposed (keeps future `/app/journey`, `/app/decisions` clean), or mount at `/events` to keep URLs shorter?
3. **Tenancy model today**: single-tenant per Firebase user for now with the multi-tenant schema in place (fastest), or wire the full Tenant + Organization + Members UI in Wave A?
