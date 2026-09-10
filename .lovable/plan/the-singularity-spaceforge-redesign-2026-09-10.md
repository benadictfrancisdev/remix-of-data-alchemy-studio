# The Singularity — SpaceForge redesign

## Goal

Rebuild SpaceForge around one dark design system: scattered business signals collapse into a coherent decision platform. The homepage carries the emotional WebGL centerpiece; every data workspace stays still, fast, and highly legible.

## 1. Foundation and route policy

- Replace the current light/dark visual mix with the supplied Singularity tokens: `#05060A`, `#0A0F1E`, `#10182C`, `#F5F6FA`, `#8B93A7`, `#F0B45C`, `#5B8DEF`, and 8% white hairlines.
- Use a light geometric display face, restrained sans body text, and JetBrains Mono for measurements, metrics, pricing, and tables.
- Update shared buttons, cards, inputs, tabs, badges, navigation, footer, loading states, focus rings, and shadows so every existing route inherits the system.
- Keep existing functionality, payments, authentication, analytics, links, and SEO content unchanged.
- Classify routes into three visual shells:
  - **Immersive marketing:** homepage gets the only full WebGL scene.
  - **Ambient marketing/editorial:** pricing, platform, features, company, founder, blog, auth, and related public pages use a lightweight static/CSS starfield and nebula.
  - **Product/data:** Data Agent, Analytics Hub, dashboards, Decision Feed, Event Engine, reports, leaderboard, and shared dashboards use solid dark surfaces with no ambience behind live data.

## 2. Homepage centerpiece

- Build a lazy-loaded React Three Fiber scene with one instanced particle field, an event-horizon collapse, and a warm/cool illuminated planet-ring resolution.
- Render the headline, supporting copy, proof, and CTAs as accessible HTML above the canvas so interaction and first text paint never wait for WebGL.
- Add a matching static poster-frame fallback that appears immediately and remains the final experience for reduced-motion users, unsupported WebGL, constrained devices, or failed loading.
- Cap pixel ratio and particle count, pause rendering outside the viewport or hidden tabs, avoid heavy post-processing, and keep Three.js out of every non-home route bundle.
- Use the headline language as a restrained atmospheric layer rather than a loud card-based hero.

## 3. Homepage information system

- Replace mixed feature-card styles with a six-module constellation: Connector, Data, Intelligence, AI, Decision, Operations.
- Give all six modules one node-and-orbit icon grammar, consistent geometry, borders, labels, and interaction states.
- Add a static benchmark section using semantic, monospace tables/stat rows for only defensible existing claims. No fabricated metrics and no ambient motion.
- Retheme the remaining homepage sections and closing action area around the same convergence narrative without repeating the WebGL centerpiece.

## 4. Pricing

- Preserve all current plans, limits, billing controls, and checkout behavior.
- Place a subtle decorative orbit system behind the tier region, ordered from Free nearest the core through Team furthest out.
- Keep pricing cards and the feature comparison table plain, aligned, keyboard-accessible, and horizontally usable on small screens.
- Replace hardcoded blue, purple, green, and yellow treatment with semantic warm, cool, success, warning, and destructive tokens.

## 5. Product workspace

- Apply the same dark palette to Data Agent, Analytics Hub, dashboard builder, Decision Feed, Event Engine, public reports, and shared dashboards.
- Remove marketing starfields from all live-data views. Use dense flat surfaces, hairline separators, restrained state colors, tabular numerals, and monospace metadata.
- Permit the static Singularity artwork only in empty, onboarding, loading, and no-data states.
- Preserve current information density, charts, navigation, and workflows while making controls visually consistent.

## 6. Accessibility and performance

- Meet WCAG AA for text, controls, focus states, and data visualization labels; never rely on color alone.
- Keep visible focus rings, semantic tables, labelled icon buttons, minimum touch targets, keyboard navigation, and a single primary heading per page.
- Centralize motion timing around `cubic-bezier(0.16, 1, 0.3, 1)` and restrict reveals to opacity plus 12–24px translation.
- Disable all nonessential animation under `prefers-reduced-motion` and retain complete static layouts.
- Test representative mobile and desktop sizes, keyboard flow, reduced motion, WebGL fallback, page errors, visual overlap, and key product paths.

## Technical details

- Add React 18-compatible `three`, `@react-three/fiber@^8.18`, `@react-three/drei@^9.122`, and Three.js types.
- Keep the hero scene in a dedicated lazy chunk and use `Suspense`, deterministic geometry, `dpr={[1, 1.5]}`, visibility gating, and delta-time animation.
- Implement lightweight reusable `MarketingBackground`, `ProductSurface`, `ConstellationGrid`, `BenchmarkTable`, and `OrbitPricingFrame` primitives.
- Extend existing Tailwind and CSS semantic tokens rather than embedding raw colors in page components.
- Validate the homepage visually in software-rendered WebGL and verify that non-home routes do not load the Three.js chunk.

## Delivery order

1. Tokens, typography, motion safeguards, and shared components.
2. Homepage WebGL hero, constellation modules, and benchmark section.
3. Pricing orbit frame and comparison cleanup.
4. Marketing/editorial route migration.
5. Product/data route migration with motion-free surfaces.
6. Responsive, accessibility, runtime, and performance verification across representative routes.