# SpaceForge Next — Phase 1
## Current vs Target Architecture

**Date:** 20 October 2026
**Status:** Documentation only. "Target" items are proposals requiring Phase 2 approval; nothing here is implemented.
**Legend per area:** ✅ Existing and verified · 🔶 Existing but unverified · 🟡 Partial or inconsistent · 🔵 Proposed change · ⬜ Not currently implemented · 🔒 Requires separate approval

---

## 1. System architecture

### Current
- **Frontend:** React 18 + Vite 5 + TS + Tailwind v3, lazy route loading. ✅
- **API boundary:** Supabase Edge Functions invoked via `invokeEdgeFunction` (Firebase bearer injection) and a globally patched client; some calls go direct via `services/api.ts`. 🟡 (two unequal paths)
- **Authentication:** Firebase Auth (email/password + Google); profile synced to `public.profiles` via `sync-profile` function. 🔶
- **Domain services:** statistics/profiling client-side (`statisticsEngine`); AI via `data-agent` (156 KB monolith), `spacebot`, `predictive-forecast`, `ada-agent-run`, `indian-business-intel`. 🟡
- **Analytics execution:** deterministic local stats + AI interpretation; some simulated ML paths. 🟡
- **Persistence:** localStorage dataset library (8 sets / 5,000 rows caps), remote dataset documents, latest-only feature history, dashboards, share tokens. 🟡
- **External integrations:** Live Connectors (14 sources, AES-GCM credential encryption), Razorpay payments, webhooks. 🔶
- **Event Engine:** events-ingest/query/stats functions + `/app/events/*` pages; several placeholder screens. 🟡

### Target (proposal)
- One API invocation path with consistent auth, mode injection, and HTTP-status fidelity. 🔵
- AI orchestration split: context resolution → plan → validate → execute → answer (see AI contract doc); the `data-agent` monolith decomposed by action domain **only after** contract freeze. 🔵🔒
- Explicit workspace context object (user, workspace, dataset id/version, filters, provenance) shared by Data Agent, Analytics, Decisions, Dashboards. 🔵
- Simulated ML paths removed or relabeled illustrative. 🔵
- Event placeholders labeled Planned until implemented. 🔵

## 2. Component architecture

### Current
- Shells: marketing `Navbar`, Data Agent `ResponsiveSidebar` + `MobileBottomNav`, Analytics `AnalyticsShell` rail, Events `AppShell` — four separate navigation definitions. 🟡
- Shared primitives: `src/components/spaceforge/*` (layout, typography, states, data, orbit), `StateView`, shadcn UI. ✅
- State: component state + localStorage/sessionStorage + dataset library + legacy Decision Feed mirror + React Query + remote docs — no single workspace context. 🟡
- 24 Data Agent nav entries; 10 Analytics modules; overlapping panels (forecasting ×3, narratives ×2, dashboards ×3, anomalies ×2, KPIs ×2). 🟡

### Target (proposal)
- One navigation registry consumed by all shells; availability states (operational/preview/planned) declared per destination. 🔵
- Canonical surfaces per capability (Dispositions Matrix); duplicate entries route to the canonical panel. 🔵
- Shared `StateView` for loading/empty/failure/partial/unavailable everywhere. 🔵
- AI interaction presented as one contextual layer (chat + evidence side panel) rather than separate assistant apps. 🔵

## 3. Data architecture

### Current
- Dataset identity: local library record (`datasetLibrary.ts`) + optional remote document (`save-dataset`); original row count may be lost; 5,000-row leading truncation. 🟡
- Raw/cleaned: cleaned data lives in workspace React state only; no durable version contract (UX-04). 🟡
- Consumers read different stores: Analytics (local library), Decision Feed (legacy mirror), Dashboards (remote docs) (UX-03). 🟡
- Analysis outputs: latest-only feature history (delete-then-insert, non-atomic). 🟡
- Provenance: inconsistent labeling of measured vs AI vs example. 🟡
- Privacy: PII scanning/tokenization exist but are not a uniform boundary; cloud save persists rows remotely. 🟡

### Target (proposal)
- Dataset descriptor: `{ id, version: raw|cleaned, rows_total, rows_retained, source, created_at }` read by every consumer. 🔵 (storage changes 🔒)
- Atomic latest-only snapshot replacement. 🔵🔒
- Provenance field on every persisted analysis output. 🔵
- Privacy decision (claim vs behavior) resolved by owner before copy or pipeline changes. 🔒

## 4. API architecture

### Current
- Functions intend `{success, data/error}` with meaningful HTTP statuses (Sprint A/B hardening on AI endpoints). ✅ for hardened set; 🟡 overall.
- Global patch can convert non-2xx JSON into `{data, error: null}` — false-success risk. 🟡
- No pagination contract for datasets; event query cursor is timestamp-only (equal-timestamp omission defect). 🟡
- Idempotency: not defined for ingest/save/share. 🟡
- Known security findings SEC-01…SEC-10 (see Phase 0.1 §5.3) — all 🔒 separate approval. Phase 1 adds: `razorpay-payment` action endpoint reads caller-supplied `action,userId` without verified Firebase identity (`razorpay-payment/index.ts:28–55`); admin entitlement is a frontend email allowlist bypassing server credit deduction (`adminConfig.ts`, `useCredits.tsx:14–27`).
- AI response caching is name-based and content-blind (user + action + datasetName + first 100 chars of query), excluding data content, version, columns and model (`data-agent/index.ts:99–106,3057–3086`). 🟡

### Target (proposal)
- Typed response adapter distinguishing network/auth/rate-limit/credit/domain/partial/success. 🔵
- Compound cursor (timestamp, id) for event pagination. 🔵
- Query/response spec v1 for AI surfaces (AI contract doc §5). 🔵
- Security fixes (SEC-01…10) scheduled as their own approved scope. 🔒

## 5. Infrastructure

### Current
- Hosting: Lovable preview/published + Vercel (`vercel.json` SPA routing). ✅
- Backend: Lovable Cloud (Supabase) — database, edge functions, auth profile storage. ✅
- Firebase: authentication only. ✅
- Secrets: managed via platform secret store; Razorpay keys, Firebase config. 🔶
- Logging/monitoring: `_shared/observability.ts` health probes (Sprint B); no product analytics or AI-quality evaluation harness. 🟡
- Background jobs: `scheduled-sync` exists; durable scheduler linkage unverified. 🟡
- Resource limits: 500 MB upload guard; 5,000-row local retention; 8-dataset library cap. ✅ (observed)

### Target (proposal)
- AI evaluation harness (offline fixtures) before any prompt/pipeline change. 🔵
- No new database, queue, microservice, or model provider is proposed. ⬜→ none added.
- Scheduled delivery remains out of scope until a real delivery worker is approved. 🔒

## 6. Preservation guarantees

Unless a separately approved requirement says otherwise, Phase 2 must preserve: all existing routes and URLs; Firebase auth behavior; subscription/credit/billing rules; connector contracts; persistence formats (with backward-compatible migration only); the `{success, data/error}` response convention; and user-controlled AI invocation.
