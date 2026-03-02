## Plan: Rebrand Full Application with Deep Navy & Glowing Blue Aesthetic

Inspired by the ASTERU reference design — deep navy backgrounds (#060B18), glowing blue/violet accents, softer rounded buttons, and smoother transitions throughout.

### Color System Overhaul (`src/index.css`)

**Dark mode (primary experience):**

- Background: deep navy `220 40% 5%` → `#060B18`
- Card: slightly lighter navy `220 35% 8%` → `#0D1425`
- Border: subtle blue-tinted `220 30% 15%`
- Primary: bright blue `215 90% 55%` (glowing blue like reference)
- Accent: violet-blue `250 80% 60%` instead of orange
- Muted foreground: soft blue-gray `220 15% 50%`
- New glow shadows with blue/violet tones

**Light mode:** Retain clean whites but shift accents from orange to violet-blue to match.

**New gradient tokens:**

- Hero gradient: radial blue-violet glow from center
- Card hover: subtle blue border glow
- Button glow: `0 0 20px hsl(215 90% 55% / 0.4)`

### Button Refinements (`src/components/ui/button.tsx`)

- Increase border-radius to `rounded-xl` base
- `hero` variant: blue-to-violet gradient with stronger glow on hover
- `glass` variant: deeper blur, blue-tinted border
- Add `duration-200` for snappier feel
- Remove orange accent references, use violet-blue

### Landing Page Components (6 files)

**Navbar (`src/components/Navbar.tsx`):**

- Add subtle bottom glow line instead of plain border

**Hero (`src/components/Hero.tsx`):**

- Update gradient text to blue→violet (remove orange references)
- Badges use blue/violet glow styling
- Smoother animation delays

**Features (`src/components/Features.tsx`):**

- Card gradients: blue→cyan→violet spectrum (no orange)
- Add hover glow effect on cards

**HowItWorks (`src/components/HowItWorks.tsx`):**

- Step number circles with blue glow
- Connector line between steps with gradient

**CTASection (`src/components/CTASection.tsx`):**

- Background glow: blue-violet instead of primary-only
- Button styles: blue-violet gradient

**Footer (`src/components/Footer.tsx`):**

- Brand icon gradient: blue→violet

### SpaceBackground Enhancement (`src/components/SpaceBackground.tsx`)

- Shift nebula colors to match new blue-violet palette
- Deepen background base color

### Data Agent Sidebar (`src/components/layout/ResponsiveSidebar.tsx`)

- Active item: blue glow left border + subtle bg glow
- Smoother hover transitions (200ms)
- Rounded sidebar items

### Dashboard & Data Agent Page (`src/pages/DataAgent.tsx`)

- Consistent card styling with new navy theme
- Tab/panel backgrounds aligned to new palette

### Tailwind Config (`tailwind.config.ts`)

- Update gradient and shadow utility definitions to blue-violet scheme

### Files to Modify (11 files)

1. `src/index.css` — Full color system overhaul
2. `tailwind.config.ts` — Gradient/shadow utilities
3. `src/components/ui/button.tsx` — Rounder, smoother buttons
4. `src/components/Navbar.tsx` — Glow border bottom
5. `src/components/Hero.tsx` — Blue-violet gradients
6. `src/components/Features.tsx` — Card glow + blue spectrum
7. `src/components/HowItWorks.tsx` — Step glow styling
8. `src/components/CTASection.tsx` — Blue-violet CTA
9. `src/components/Footer.tsx` — Brand color update
10. `src/components/SpaceBackground.tsx` — Deeper navy nebulas
11. `src/components/layout/ResponsiveSidebar.tsx` — Glow active states  
  
where change the button design with good colour and moreover great epic button design 