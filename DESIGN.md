# SpaceForge — Graphite-inspired application design

Adapted from the user-provided Graphite reference (graphite.dev, captured May 1, 2026). Supersedes Unkey, Builder and Lotus; preserve SpaceForge identity and business workflows.

- Every route: #0a0a0a background, near-black panels, #262626 dividers, white text and gray supporting text. No separate white workspace.
- Emphasis is monochrome: primary actions are near-white with dark text; the main call-to-action adds a soft warm/blue glow; secondary actions are dark filled with a thin border. Green is reserved for status. Charts use white, green, muted gold and grays.
- Typography: Inter Tight, medium-weight sentence-case headings with tight tracking; monospaced labels for data.
- Geometry: 8px controls and cards, double-framed product panels, centered section headings above bordered bento cards.
- Identity: SpaceForge S raster artwork stays. The landing hero is one headline, one subline, a "Start free" button and a real Dashboard Studio screenshot over a CSS-only star field with a soft white glow; no 3D, canvas or video.
- Interaction: stars twinkle slowly, sections reveal once, route content enters gently. Nothing depends on motion; pause and reduced-motion freeze it. 44px touch targets. One accent (white), one typeface (Inter Tight), one 8px corner size, shared Button for actions.
- Implementation: semantic HSL tokens in the global stylesheet, shared Button variants and the route-level shell. No new data, AI, billing or cloud operations.
