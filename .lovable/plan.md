

## Plan: Full ASTERU HTML Design Integration + Layout Changes

### Summary

Port the exact SpaceForge HTML visual system (starfield+nebula canvas, globe canvas, custom cursor, grain/vignette overlays, fonts, button styles) into the React app, plus restructure the Data Agent layout (cognitive lens horizontal above upload, sidebar behavior, scientist mode additions).

---

### 1. Replace `index.html` with ASTERU shell

**File: `index.html`**

Add the full ASTERU infrastructure directly in `index.html` (outside React):
- Load fonts: `Bricolage Grotesque`, `Cabinet Grotesk`, `Inter`, `JetBrains Mono`
- Add `#sf-cursor` + `#sf-cursor-ring` divs for custom cursor
- Add `<canvas id="sf-bg-canvas">` (fixed, z-index 0) — starfield + nebula
- Add `<canvas id="sf-globe-canvas">` (fixed, bottom, z-index 1) — rotating globe with arch/horizon
- Add `#sf-grain` div (noise overlay, z-index 2)
- Add `#sf-vignette` div (radial vignette, z-index 3)
- Set `#root` to `position:relative; z-index:10`
- Embed the cursor tracking JS, starfield canvas JS, globe canvas JS, and scroll-reveal observer JS in a `<script>` block — exactly as provided in the uploaded HTML
- Add all ASTERU CSS variables (`--void`, `--deep`, `--surface`, `--card`, `--plasma`, `--ion`, `--forge`, etc.) and utility classes (`.sf-btn`, `.sf-card`, `.sf-glass`, `.sf-pill`, `.sf-gradient-text`, `.sf-display-xl/lg/md`, `.sf-reveal`) as a `<style>` block
- Set `body { cursor: none; background: #010208; }`

### 2. Update `src/index.css` — Merge ASTERU tokens

Add the SpaceForge HTML color tokens alongside existing Tailwind tokens in `.dark`:
- `--void: #010208`, `--deep: #03040f`, `--surface: #07091c`
- `--plasma: #0066ff`, `--ion: #00c8ff`, `--forge: #ff6600`, `--aurora: #6633ff`
- Update `--background` to use `#010208`
- Update `--card` to `#0a0d24`
- Update `--border` to `rgba(255,255,255,0.06)`
- Add font-family variables for display/body/mono
- Add `.sf-*` utility classes if not already covered by index.html `<style>`

### 3. Simplify `SpaceBackground.tsx`

Since the starfield canvas, globe canvas, grain, and vignette are now rendered globally via `index.html`, **remove** the canvas/planet/orbital ring logic from `SpaceBackground.tsx`. Keep only:
- Light mode: soft gradient sky (existing)
- Dark mode: transparent (let the HTML canvases show through)

This prevents double-rendering of starfields.

### 4. Cognitive Lens — Horizontal above Upload

**File: `src/pages/DataAgent.tsx`**

Move `CognitiveModeSelector` from the sidebar into the main content area, positioned horizontally above the upload panel:
- Remove `modeSelector` prop from `<ResponsiveSidebar>`
- Add `<CognitiveModeSelector>` inside `<main>`, before the tab content, rendered as a horizontal row

**File: `src/components/data-agent/CognitiveModeSelector.tsx`**

Add a new layout mode (default = horizontal):
- Three pill-shaped buttons side by side with icon + label + tagline
- Active state uses mode-specific accent color with glow
- Responsive: stack on mobile

### 5. Sidebar — "Data Agent" click behavior

**File: `src/components/layout/ResponsiveSidebar.tsx`**

When clicking "Data Agent" in the sidebar header:
- Collapse sidebar to the left (animate `ml` transition)
- Show the Data Agent functions panel inline
- Currently clicking toggles collapse — keep that behavior but ensure the sidebar slides left smoothly

### 6. Scientist Mode — Add NLP, Predict, Causal, Narratives, Trust Layer

**File: `src/pages/DataAgent.tsx`**

Update the `getNavGroups` scientist section to include:
```
Research: Hypothesis, Experiment, Features, ML Arena, Research Paper
Analysis: NLP Engine, Predict, Statistics, Causal Model
AI Engine: Narratives, Trust Layer
```

Add corresponding tab render blocks (reuse existing lazy components: `NaturalLanguageEngine`, `PredictiveAnalytics`, `PredictiveCausalModeling`, `ExecutiveNarrativeGenerator`, `ExplainabilityTrustLayer`).

### 7. Founder Mode — Ensure required functions

Currently has: Biz KPIs, Risk Engine, Actions, Simulate, Investor Report, NLP, Dashboard, Narratives. This is already comprehensive. No changes needed unless user specifies additional.

### 8. Footer — Help after login credentials

**File: `src/components/Footer.tsx`**

Add a "Help" link in the footer, positioned after the sign-in/credentials section (the Company column). Add it as a new item in the Resources or Company column, or as a standalone link in the bottom bar area after the social icons.

### 9. Button styling — Port ASTERU button classes

**File: `src/components/ui/button.tsx`**

Add new CVA variants matching the HTML:
- `plasma`: `linear-gradient(135deg, #0066ff, #0044cc, #0033aa)` with plasma glow shadows
- `forge`: `linear-gradient(135deg, #ff6600, #dd4400, #cc3300)` with forge glow
- `ion`: transparent with cyan border and inner glow
- `ghost-sf`: `rgba(255,255,255,0.04)` with subtle edge border
- All with `::after` shimmer sweep on hover (CSS in index.css)
- `border-radius: 10px` (not pill — matches HTML)

### 10. White Lightning Arch in Background

The globe canvas from the HTML already renders the "arch of white lightning" — it's the atmospheric horizon glow (bright white filament arc) at the equator of the globe. This is included in the globe canvas JS from step 1. It will be visible as a fixed background element on all pages.

---

### Files to modify/create (8 files)

| File | Action |
|---|---|
| `index.html` | Major rewrite — add ASTERU canvases, cursor, grain, vignette, fonts, CSS, JS |
| `src/index.css` | Add ASTERU color tokens and utility classes |
| `src/components/SpaceBackground.tsx` | Simplify — dark mode becomes transparent |
| `src/pages/DataAgent.tsx` | Move cognitive lens to main area, add scientist tabs |
| `src/components/data-agent/CognitiveModeSelector.tsx` | Add horizontal layout mode |
| `src/components/layout/ResponsiveSidebar.tsx` | Remove mode selector, clean up |
| `src/components/Footer.tsx` | Add Help link |
| `src/components/ui/button.tsx` | Add plasma/forge/ion/ghost-sf variants |

