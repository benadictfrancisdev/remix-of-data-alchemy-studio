

## Plan: Apply ASTERU Reference Design to SpaceForge

Adopt the exact ASTERU colour system, canvas starfield, planet orb, orbital rings, and radial glows -- without changing any content.

### Colour System Update (`src/index.css`)

Replace CSS custom properties with ASTERU's exact palette:

**Dark mode:**
- `--background`: `#020408` (deepest navy)
- `--card`: `rgba(10,20,45,0.7)` mapped to `220 50% 10%`
- `--border`: `rgba(59,142,248,0.25)` → `212 90% 60% / 0.25`
- `--primary`: `#1a6ff4` → `216 90% 53%`
- `--accent`: `#6c3de8` → `258 78% 57%`
- `--foreground`: `#f0f4ff` → `222 100% 97%`
- `--muted-foreground`: `#8899bb` → `220 30% 63%`
- New token `--cyan-acc`: `#06d6f7` → `187 96% 49%`
- New token `--blue-glow`: `#4da6ff` → `210 100% 65%`
- Glow shadows: `0 0 20px rgba(26,111,244,0.4)`, `0 0 60px rgba(26,111,244,0.2)`

**Light mode:** Keep clean whites but shift accent from violet to match `#1a6ff4` / `#6c3de8` spectrum. Add cyan accent.

### SpaceBackground — Full Rebuild (`src/components/SpaceBackground.tsx`)

Replace current SVG-based starfield with a **canvas-based twinkling starfield** matching ASTERU exactly:

1. **Canvas starfield**: 300 stars with `requestAnimationFrame` loop, sine-wave twinkling, ~15% blue-tinted stars (`rgba(77,166,255,...)`) rest `rgba(200,220,255,...)`
2. **Planet orb**: Half-dome planet at bottom of hero using `radial-gradient` with atmospheric glow (`box-shadow: 0 0 80px rgba(59,142,248,0.3), 0 0 160px rgba(59,142,248,0.15)`) and scroll-based parallax
3. **Floating orbital rings**: 3 concentric rings (280px, 380px, 480px) with `border: 1px solid rgba(59,142,248,0.2)` and slow `spin` animation (20s, 30s reverse, 40s)
4. **Radial section glows**: Blue/purple `radial-gradient` behind each major section (Features, Services, CTA)
5. **Nebula clouds**: Keep existing but use ASTERU's exact colors (`rgba(26,111,244,0.15)`, `rgba(108,61,232,0.12)`, `rgba(6,214,247,0.08)`)

Light mode: Disable canvas, show soft gradient sky only.

### Hero Section Update (`src/components/Hero.tsx`)

- Add **planet-wrap** div below CTA buttons: half-dome planet with atmospheric glow and `planet-glow` radial beneath it
- Gradient text: change to `#3b8ef8 → #06d6f7 → #8b5cf6` (ASTERU's exact blue→cyan→purple)
- Badge: border `rgba(59,142,248,0.3)`, background `rgba(26,111,244,0.08)`, text color `#4da6ff`
- Stat cards: `background: rgba(10,20,50,0.8)`, `border: 1px solid rgba(59,142,248,0.2)`, hover glow `0 10px 40px rgba(26,111,244,0.2)`

### Feature Cards (`src/components/Features.tsx`)

- Card background: `rgba(10,20,45,0.7)`
- Border: `rgba(59,142,248,0.12)`, hover: `rgba(59,142,248,0.4)`
- Hover transform: `translateY(-6px)` with `box-shadow: 0 20px 60px rgba(26,111,244,0.15)`
- Top glow line on hover (1px gradient: `transparent → #3b8ef8 → transparent`)
- Icon container: `linear-gradient(135deg, rgba(26,111,244,0.2), rgba(108,61,232,0.2))` with border `rgba(59,142,248,0.25)`

### HowItWorks (`src/components/HowItWorks.tsx`)

- Step icons: same gradient icon bg as features
- Connector lines: `linear-gradient` with ASTERU blue

### CTA Section (`src/components/CTASection.tsx`)

- CTA card: `background: rgba(10,20,50,0.5)`, `border-radius: 32px`, `border: 1px solid rgba(59,142,248,0.2)`, `backdrop-filter: blur(20px)`
- Top glow line: `linear-gradient(90deg, transparent, #3b8ef8, #8b5cf6, transparent)`
- Background: `radial-gradient(ellipse at 50% 50%, rgba(26,111,244,0.12) 0%, transparent 65%)`

### Navbar (`src/components/Navbar.tsx`)

- Background: `rgba(2,4,8,0.6)` with `backdrop-filter: blur(20px)`
- Bottom border: `1px solid rgba(59,142,248,0.12)`
- Primary button glow: `box-shadow: 0 0 20px rgba(26,111,244,0.4)`

### Footer (`src/components/Footer.tsx`)

- Border top: `rgba(59,142,248,0.08)`
- Bottom text color: `#4a5a7a`

### Button Variants (`src/components/ui/button.tsx`)

- `hero`: `linear-gradient(135deg, #1a6ff4, #6c3de8)` with `box-shadow: 0 0 30px rgba(26,111,244,0.5)`, hover: `0 0 50px rgba(26,111,244,0.7)`, `rounded-full`
- `glass`/`outline`: border `rgba(59,142,248,0.25)`, hover border `#3b8ef8`, `rounded-full`
- All buttons: `border-radius: 50px` (pill shape matching ASTERU)

### Files to Modify (8 files)

1. `src/index.css` — Full colour system to ASTERU palette
2. `src/components/SpaceBackground.tsx` — Canvas starfield + planet orb + orbital rings + radial glows
3. `src/components/Hero.tsx` — Planet element, ASTERU gradients, stat card styling
4. `src/components/Features.tsx` — Card styling with ASTERU colours and hover effects
5. `src/components/HowItWorks.tsx` — ASTERU blue icon/connector styling
6. `src/components/CTASection.tsx` — Glassy CTA card with top glow line
7. `src/components/Navbar.tsx` — Deeper backdrop, blue-tinted border
8. `src/components/ui/button.tsx` — Pill-shaped buttons with ASTERU gradients and glow

