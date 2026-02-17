

# Improve App Performance

## Issues Found

### 1. SpaceBackground renders 1200+ SVG elements with animations
The `SpaceBackground` component creates 1,200 stars as individual SVG `<circle>` elements, each with its own `<animate>` tag. Plus 15 accent stars, 20 floating dust `<div>` elements, nebula clouds, and a moon -- all rendered on every page load. This is the single biggest performance bottleneck.

### 2. Render-blocking Google Fonts import
`index.css` line 1 uses `@import url(...)` for Google Fonts, which blocks rendering until the fonts are downloaded.

### 3. No lazy loading on the landing page
All landing page components (Hero, Features, HowItWorks, CTASection, Footer, DemoModal, DonateModal) are eagerly imported and rendered, even sections below the fold.

### 4. DataAgent page is already well-optimized
It uses `lazy()` + `Suspense` for heavy components and virtual scrolling for tables -- no changes needed there.

### 5. No `React.memo` on static landing components
Components like Features, HowItWorks, CTASection, and Footer are purely static but re-render whenever the parent re-renders.

### 6. QueryClient has no stale/cache configuration
The `QueryClient` uses defaults with no `staleTime` or `gcTime`, causing unnecessary refetches.

---

## Plan

### Step 1: Optimize SpaceBackground (biggest win)
- Reduce star count from 1,200 to 400 (visually identical with proper sizing)
- Replace individual SVG `<animate>` elements with a single CSS animation approach using `opacity` classes -- far fewer DOM nodes
- Use `useMemo` to memoize the star generation
- Use `will-change: transform` on parallax layers for GPU compositing
- Remove the "accent stars" section (15 extra SVG circles) that regenerates random positions on every render (no `useMemo`)
- Memoize dust particles with `useMemo` to prevent re-creation on re-render

### Step 2: Move Google Fonts to `<link>` with preconnect
- Remove the `@import` from `index.css`
- Add `<link rel="preconnect">` and `<link rel="stylesheet">` tags to `index.html` for non-blocking font loading

### Step 3: Lazy load below-the-fold sections
- Wrap Features, HowItWorks, CTASection in `React.lazy` + `Suspense`
- Keep Hero eagerly loaded (above the fold)

### Step 4: Memoize static components
- Add `React.memo` to Features, HowItWorks, CTASection, Footer

### Step 5: Configure QueryClient caching
- Set `staleTime: 5 * 60 * 1000` (5 min) and `gcTime: 10 * 60 * 1000` to reduce unnecessary refetches

### Step 6: Add `loading="lazy"` to the QR code image
- In DonateModal, the UPI QR image loads eagerly even though it's inside a modal that's rarely opened

---

## Technical Details

### Files to modify:
- `src/components/SpaceBackground.tsx` -- Reduce stars, memoize, CSS animations, fix accent star re-render
- `src/index.css` -- Remove `@import` for Google Fonts
- `index.html` -- Add preconnect + stylesheet links for Google Fonts
- `src/pages/Index.tsx` -- Lazy load below-fold sections
- `src/components/Features.tsx` -- Wrap export in `React.memo`
- `src/components/HowItWorks.tsx` -- Wrap export in `React.memo`
- `src/components/CTASection.tsx` -- Wrap export in `React.memo`
- `src/components/Footer.tsx` -- Wrap export in `React.memo`
- `src/App.tsx` -- Configure QueryClient with staleTime/gcTime
- `src/components/DonateModal.tsx` -- Add `loading="lazy"` to QR image

### Expected impact:
- DOM nodes reduced by roughly 2,400+ (from star SVGs alone)
- First paint faster due to non-blocking fonts
- Below-fold JS deferred until needed
- Fewer unnecessary re-renders on static sections
