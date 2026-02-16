

# Fix Light Mode Colors and Visibility

## Problem
When switching to light mode, text and designs become invisible or unreadable because:
1. The **SpaceBackground** always renders a deep dark space gradient -- it covers the entire page behind everything
2. The **Hero** component uses hardcoded dark-theme colors like `text-white` and dark HSL values for text and card backgrounds
3. Stat cards, subheadlines, and trust indicators all use colors designed only for dark backgrounds

## Solution

### 1. Make SpaceBackground theme-aware
- In light mode: hide the dark space gradient, stars, nebulas, and moon entirely (or replace with a subtle light gradient)
- In dark mode: keep the current space effect
- Use the `useTheme()` hook to detect current mode

### 2. Fix Hero text colors
Replace hardcoded colors with Tailwind theme tokens:

| Element | Current (broken in light) | Fixed |
|---------|--------------------------|-------|
| Headline | `text-white` | `text-foreground` |
| Subheadline | `color: "hsla(215, 30%, 80%, 0.8)"` | `text-muted-foreground` (remove inline style) |
| Stat card bg | `hsla(220, 40%, 15%, 0.35)` | Theme-aware: dark bg in dark mode, light bg in light mode |
| Stat values | White gradient text | `text-foreground` in light, keep gradient in dark |
| Stat labels | `hsla(215, 25%, 65%, 0.9)` | `text-muted-foreground` |
| Trust indicators | `hsla(215, 20%, 60%, 0.8)` | `text-muted-foreground` |
| Badge bg | `hsla(220, 70%, 50%, 0.1)` | Use `bg-primary/10 border-primary/20` |
| Watch Demo btn | Dark glassmorphism | `bg-secondary border-border` |

### 3. Files to modify

- **`src/components/SpaceBackground.tsx`** -- Wrap entire render in a dark-mode-only condition using `useTheme()`. In light mode, render a subtle light gradient or nothing.
- **`src/components/Hero.tsx`** -- Replace all hardcoded HSL inline styles with Tailwind theme classes. Use `useTheme()` where conditional styling is needed.

### Technical Details

**SpaceBackground.tsx changes:**
- Import `useTheme` from `@/hooks/useTheme`
- If `theme === 'light'`, render a minimal light background (subtle gradient using CSS variables) instead of the full space scene
- If `theme === 'dark'`, render the existing space background unchanged

**Hero.tsx changes:**
- Replace `text-white` with `text-foreground`
- Replace inline `color` styles with `className="text-muted-foreground"`
- Replace inline `background` styles on stat cards with conditional classes: `bg-card/80 border border-border` (works in both themes)
- Replace inline gradient text on stat values with `text-foreground font-bold` (simpler, works in both)
- Replace inline badge/button backgrounds with Tailwind classes like `bg-primary/10`, `bg-secondary`
- Use `useTheme()` hook only where a simple class swap won't suffice

