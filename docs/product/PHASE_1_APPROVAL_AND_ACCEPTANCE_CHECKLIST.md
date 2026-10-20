# SpaceForge Next — Phase 1
## Approval and Acceptance Checklist

**Date:** 20 October 2026
**Status:** Awaiting owner approval. Phase 1 produced documentation only; no application changes were made.

---

## 1. Decisions required from the owner

| # | Decision | Options | Blocks |
|---|---|---|---|
| D1 | Approve the simplified product scope (5 primary destinations, core workflow) | Approve / adjust | All Phase 2 work |
| D2 | Privacy: marketing says raw data stays in browser; cloud save persists rows remotely | Change copy / change behavior / both | FR-1, trust requirements |
| D3 | Event Engine disposition | Keep + label placeholders as Planned / defer entire domain | FR-8, Dispositions §6 |
| D4 | Simulated ML tools | Relabel as illustrative / remove from navigation / implement real estimation (largest effort) | Dispositions §7 |
| D5 | Scheduled report delivery mock | Remove dormant panel / keep hidden | Dispositions §4 |
| D6 | Consolidation pairs (forecasting ×3, dashboards ×3, narratives ×2, Q&A ×2) — approve comparison-then-merge approach | Approve / keep separate | Phase 2 consolidation slices |
| D7 | Security scope SEC-01…SEC-10 plus new Phase 1 items (razorpay-payment caller identity; frontend admin credit bypass) scheduling | Bundle with Phase 2 / separate security sprint | Architecture §4 |
| D9 | ForecastChatbot context bug (server never reads `additionalContext`/`chatHistory`) — fix in S3 pipeline work or as a standalone hotfix | S3 / hotfix | AI contract RC-2 |
| D8 | AI evaluation spend: offline fixtures only, or approved bounded live evaluation | Offline / bounded live | AI contract §6 |

## 2. Phase 2 entry criteria (all must hold)

- [ ] D1–D8 decided and recorded.
- [ ] Test strategy approved (no test runner exists in the repo today — approve a minimal frontend harness or external runner).
- [ ] Isolated test environment/accounts approved for authenticated journey tests (Phase 0.2 boundary).
- [ ] Phase 2 slice list (below) prioritized; one slice approved at a time.

## 3. Proposed Phase 2 slices (exact changes, in dependency order)

| Slice | Content | Docs basis | Risk |
|---|---|---|---|
| S1 | Navigation registry + mobile ID fixes + truthful availability labels (no feature removal) | FR-8; UX-01/02/05/10 | Low |
| S2 | Dataset context unification: one descriptor consumed by Data Agent, Analytics, Decisions, Dashboards; raw/cleaned version contract | FR-2; UX-03/04 | Medium — touches all consumers |
| S3 | AI query pipeline v1: context resolution + bounded plan + deterministic execution + concise response, behind spec_version flag; offline eval harness first | AI contract §3–6 | Medium — all AI surfaces |
| S4 | Integrity fixes: statistics defects (growth placeholders, outlier rate), cleaning truthiness bug, false-success API patch, report partial-failure visibility | FR-3/4/7; R-A03/05, RC-7 | Medium |
| S5 | Consolidation of duplicate entry points onto canonical surfaces (after S1–S2 stabilize) | Dispositions §1–4 | Medium |
| S6 | Security scope SEC-01…SEC-10 (separately reviewed) | Architecture §4 | High — needs negative tests |
| S7 | Event Engine placeholder resolution per D3 | Dispositions §6 | Low–Medium |

## 4. Acceptance criteria per slice (summary)

- **S1:** Every nav destination opens a mounted panel or labeled state on desktop + 390px mobile; R-U01–U04 pass; zero route removals.
- **S2:** All consumers display identical dataset id/version/rows; cleaning never loses rows (R-A03); reload restores identical context.
- **S3:** Evaluation set E-01…E-14 passes offline; provenance labels on 100% of responses; no change to credit charging without D8.
- **S4:** R-A04/A05 reference fixtures pass; non-2xx never renders as success; partial report failures visible.
- **S5:** Each consolidation pair compared in writing before merge; legacy URLs redirect, never 404.
- **S6:** Negative authorization tests pass for each SEC item in a controlled environment.
- **S7:** Placeholder screens labeled Planned or implemented; no "unlocks after ingestion" implication without implementation.

## 5. Standing constraints (carry into every phase)

- No mock data presented as real; no unverified capability claims.
- No paid AI evaluation without explicit approval.
- No route/sidebar removal without owner sign-off.
- Preserve auth, billing, credits, connectors, persistence contracts.
- A successful build is never evidence of analytical correctness.
- Verified facts, source-level findings, assumptions, and recommendations stay distinctly labeled.

## 6. Sign-off

| Role | Name | Decision | Date |
|---|---|---|---|
| Product owner | Benadict Francis | ☐ Approve Phase 1 docs / ☐ Request changes | |
| Phase 2 start | — | ☐ Approved slice: ___ | |
