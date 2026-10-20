# Slice 3 — Visual system and interaction specification

20 October 2026. Pre-implementation specification, not a completion claim.

## Direction
Calm, light-first neutral analytics with a restrained accent and an equally readable dark theme. Preserve explicit saved theme preferences. Consolidate competing token declarations instead of adding another override layer. Reuse existing Button, Select, Dialog, Sheet, Tabs and state primitives. Eight-pixel maximum standard corner radius; compact analytical content, unframed sections, consistent readable headings, no ornamental workspace backgrounds.

## Navigation and workflow
One shared workspace navigation definition: Overview, Data, Analyze, Decisions, Dashboards & Reports, Events. Preserve existing URLs and aliases. Add Overview as an additive entry, not a replacement for the public homepage. Map Data to the existing Data Agent preparation panels, Analyze to its question composer with contextual access to Analytics modules, and retain dashboard/report tools. Resolve panel selections through URL state so direct links and back/forward work. Expert tools remain available contextually rather than disappearing.

Default journey: Bring in data → Understand → Analyze → Inspect findings → Save/share. Never auto-invoke AI on navigation/upload. Desktop and mobile expose equivalent destinations; no unsupported mobile panel identifiers. Events retain contextual subnavigation inside the shared shell.

## Interaction contracts
- Overview uses the existing account-scoped browser library and real available datasets; no invented activity.
- Dataset context remains compact: effective source, analyzed/available/original counts, raw/cleaned state, sampling, filters and browser/cloud provenance.
- Composer labels and icon controls have accessible names; advanced settings disclose progressively. Answers remain plain text; distinguish actual calculations from AI interpretation without adding unsupported confidence/evidence.
- Empty states offer the next real action, not sample findings disguised as results. Errors never fall back to a success claim.
- Dashboard field/chart controls remain accessible on phones using existing handlers. Preserve saved filters, hydration guards and browser-only save limitations.
- Alert, search, monitoring, settings and other nonfunctional actions become truthful planned/unavailable states; do not invent services.
- Marketing, auth, pricing and legal pages share typography/tokens without changing financial rules or SEO identity.

## Non-negotiable boundaries
Preserve Slice 1/2 helpers, account ownership, content fingerprints, raw/cleaned distinction, request contracts, auth, credits, entitlements, generation guards and persistence. Do not add uploads, schemas, providers or paid AI tests. Existing cloud-save versus browser-only privacy claims conflict; document rather than silently changing persistence.

## Verification
Inspect desktop/mobile screenshots, keyboard and focus behavior, chart/table scrolling, touch controls and dialog sizing. Target widths: 1440, 1280, 1024, 768, 390, 320. Theme and empty/populated/error states require separate checks. Builds/typechecks are harness-managed; deterministic scripts and browser suite run explicitly.