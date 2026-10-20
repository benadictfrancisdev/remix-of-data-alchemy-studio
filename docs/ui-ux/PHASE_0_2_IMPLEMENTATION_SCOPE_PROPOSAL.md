# SpaceForge Next — Phase 0.2
## First Bounded Implementation Scope Proposal

**Prepared for:** Benadict Francis / SpaceForge  
**Date:** 20 October 2026  
**Status:** Proposal only; **not implemented**.  
**Baseline:** `4e75ec7`. See [assessment](PHASE_0_2_BASELINE_AND_RISK_ASSESSMENT.md), [ledger](PHASE_0_2_CAPABILITY_EVIDENCE_LEDGER.md) and [regression matrix](PHASE_0_2_USER_JOURNEYS_AND_REGRESSION_MATRIX.md).

## 1. Recommended slice: Data Agent mobile destination correctness

**User problem:** Some phone destinations emit IDs that do not match mounted workspace panels. A tap can leave users at an unmatched panel instead of the intended tool. Existing routes, tools and data behavior should survive unchanged.

**Evidence:** `src/components/layout/MobileBottomNav.tsx:38–55` versus `src/pages/DataAgent.tsx:73–125,624–627`. This is a source-established mismatch; signed-out redirect prevents current authenticated tap verification. Phase0.2 did not implement or claim to reproduce the loaded mismatch end-to-end.

### Exact scope

| File/module | Proposed change | Preserve |
|---|---|---|
| `src/components/layout/MobileBottomNav.tsx` | Align known menu values with existing mounted IDs; remove unsupported destinations; selected-state/accessibility semantics; preserve Sheet dismissal | Existing props `activeTab`, `onTabChange`, `hasData`; primary/More pattern; data gates; theme control; existing UI primitives/tokens. |
| `src/components/layout/MobileBottomNav.test.tsx` **proposed new test file** | Small focused behavioral tests for enabled destination callbacks, disabled gates and More dismissal | Test UI behavior, not copy/snapshots. Test runner choice must be approved first; no existing root test infrastructure found. |

**No application edits to `DataAgent.tsx` planned.** Its existing panel IDs and mounted tools remain authoritative. Reconcile against current source immediately before implementation; do not invent modules to satisfy old menu entries.

| Existing emitted value | Mounted destination | Proposed disposition |
|---|---|---|
| `upload` | `upload` | Preserve. |
| `preview` | `preview` | Preserve, data-required. |
| `powerbi` | `power_bi` | Correct callback value; existing Power BI-style dashboard tool, no external integration claim. |
| `chat` | `chat` | Preserve. |
| `connect` | `live_connectors` | Correct callback value; no source connection/sync executed by navigation test. |
| `nlp` | `nlp_engine` | Correct callback value; do not run AI on tap during tests. |
| `analyze` / `predict` / `visualize` / `report` | Existing same-name panels | Preserve IDs/gates; panel display ≠ executing analysis/export. |
| `dashboard` | `master_dashboard` | Correct callback value; preserve tool semantics. |
| `ml` / `stream` | No registered matching destination found | Remove unmatched menu entries only; do not remove underlying tools/files or map to arbitrary new modules. If current source adds a valid panel before approval, reassess against actual registry. |

Do not globally rewrite navigation or introduce a second design system. A shared registry across all shells can be evaluated later, after this bounded correctness change proves stable.

## 2. Existing contracts to preserve

- Existing Data Agent/Analytics/Events/company URLs and browser navigation.
- `MobileBottomNavProps` callback contract and `DataAgent` active-tab ownership.
- Existing `requiresData` guards, sign-in behavior, entitlements, credits, subscriptions and payment controls.
- Raw/cleaned data, sampling, local/cloud persistence, storage keys, latest snapshots and profile sync.
- Existing APIs, response shapes, authenticated function helper and endpoint identifiers.
- Desktop sidebar groups/panel mounts and existing tool behavior.
- Current SpaceForge token system, Button/Sheet/ThemeToggle controls and reduced-motion support.
- Other mobile/public/Event/dashboard navigation. This slice does not certify or silently alter them.

## 3. Dependencies and risk

1. **Loaded testing context:** current app uses Firebase, not a substitute Cloud session. Use an approved isolated app context or component fixture. Public signed-out testing alone cannot prove mounted panel selection.
2. **No accidental spend/write:** requesting a destination must not run AI, connector tests, remote saves or profile/bootstrap writes in audit fixtures. Instrument and block such requests; distinguish that from successful backend verification.
3. **Test infrastructure gap:** `package.json:6–11` has no test command; no conventional tests found. Before next phase, approve either existing external harness integration or a minimal frontend-only test setup. If dependency/config changes are needed, enumerate and approve those separately; this proposal does not implicitly authorize installs.
4. **Mounted tools may auto-run:** preserve behavior in production, intercept effects in controlled navigation fixtures; full spend-trigger review remains a separate scope.
5. **Low/medium regression risk:** IDs are local callbacks, not API/storage contracts. Main risk is misrouting an existing tool or changing data gating. Do not rename authoritative panel IDs.

## 4. Acceptance criteria

### Phone (390×844 and 360px-wide follow-up)

- Every enabled primary and More destination emits a valid existing mounted panel ID and visibly selects the intended existing panel using an approved loaded fixture.
- Dashboard selects `power_bi`; Connect selects `live_connectors`; NLP selects `nlp_engine`; Auto Dashboard selects `master_dashboard`.
- No `ml`/`stream` unmatched callback can be emitted. Underlying ML/stream-related source is not deleted.
- With no data, existing requiresData destinations remain disabled; Upload and Connect retain their existing eligibility.
- More closes after selecting a supported enabled option; Escape, focus trapping/restoration and touch affordances follow the existing Sheet contract.
- Active destination is programmatically indicated; enabled controls have accessible names/visible keyboard focus.
- No document horizontal overflow; bottom actions do not obscure selected-panel task controls at safe-area boundaries.
- Keyboard and touch both reach every enabled destination. No AI/backend completion is claimed from this UI-only fixture.

### Desktop (1280×1800 and selected768/1440px follow-up)

- Existing desktop sidebar groups, labels, IDs, data gates and panel mounts remain unchanged.
- Existing URLs and auth redirect work as before; no global shell/theme/layout changes.
- Phone-only navigation remains hidden at the existing desktop breakpoint.
- Current compilation signal has no errors; test results recorded honestly, with real authenticated journey verification separately identified.

## 5. Functional and regression tests required

| Test | Concrete assertion | Layer / status |
|---|---|---|
| Callback mapping | Press each enabled control; emitted values exactly match existing mounted destinations | Component behavior; **not written/run yet**. |
| Gate preservation | `hasData=false` cannot emit preview/power_bi/chat/etc.; upload/live_connectors remain eligible per current rules | Component behavior; **not run**. |
| More dismissal | Selection emits one callback and closes Sheet; keyboard focus returns sensibly | Component/browser; **not run**. |
| Selected state | Only selected primary/overflow destination reports active semantics | Accessibility behavior; **not run**. |
| Loaded Data Agent | Corrected four destinations show corresponding mounted tools, no blank unmatched screen | Approved isolated/fixture browser; **not run**. |
| No side effects | Navigation fixture records zero allowed AI, connector fetch, remote save, event ingest, delivery or payment calls | Intercepted browser; **not run**. |
| Desktop regression | Existing panel selections and gates still work, valid URLs preserved | Browser/component; **not run**. |
| Responsive | Named phone/desktop views fit; Sheet does not trap inaccessible content | Screenshots + keyboard; **not run**. |

Tests must assert callbacks/eligibility/state, not textual copy, CSS or snapshots. Functional rule values above come from **existing registered modules**, not newly invented business rules. A successful build alone cannot satisfy these gates.

## 6. Rollback

Before implementation, capture the then-current file baseline without discarding user edits. If routing regressions occur, revert **only the approved mobile-navigation diff** through the managed revision mechanism; remove only newly approved test additions if abandoning the slice. No schema/data migration, persisted-state recovery or backend rollback should be required. Avoid stateful shell Git commands. Re-run the same callback/gating/browser checks after rollback.

## 7. Explicit exclusions

- Homepage/galaxy redesign, global color changes, all-page refactoring or a new shared shell.
- Mobile Event navigation repair, Navbar/Share/header overlap, tour lifecycle or invalid Analytics route recovery (separate bounded slices).
- Cleaning response contract, dataset/state/version unification or storage/privacy behavior.
- Dashboard sharing/readback, race conditions, filters/export, reports or scheduled delivery implementation.
- Model/provider routing, AI output, simulations, forecasting, billing or numerical formula changes.
- Authentication/authorization/RLS/security fixes, effective hosted provider/policy changes, infrastructure or migrations.
- Customer communications, payments, external connector runs, production event ingestion or paid AI tests.
- New Incident/Graph/Markdown/Production Intelligence features or marketing claims of operational readiness.

## 8. Approval checkpoint and unresolved items

**Approve now:** Phase0.2 evidence boundaries and the single mobile destination correctness scope, with preservation criteria above.

**Must resolve before implementation acceptance:** the isolated loaded-workspace test strategy and approved test runner/harness (no suite currently available). These are technical approval dependencies, not a request for customer credentials.

**Approve separately:** urgent authorization review SEC-01–04; cleaning/analytics correctness; saved-output API/persistence fixes; dataset isolation; real-connector and AI-spend certification. Those risks remain explicit even if the mobile slice succeeds.

**STOP:** four assessment documents are the only repository writes in Phase0.2. No source-code changes begin without explicit next-phase approval.
