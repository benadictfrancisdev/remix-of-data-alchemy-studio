
# Add App Quote "Ask. Understand. Decide." to the Landing Page

## What Changes

Add the tagline **"Ask. Understand. Decide."** as a prominent, styled quote in the Hero section -- placed between the badge and the main headline. It will appear as a clean, spaced-out typographic element with a subtle gradient or accent styling to make it feel like a brand motto.

## Placement

```
Badge: "AI-Powered Data Analytics"
       |
Quote: "Ask. Understand. Decide."   <-- NEW
       |
Headline: "Transform Your Data Into Actionable Insights"
```

## Styling

- Uppercase, letter-spaced typography for a motto feel
- Uses `text-muted-foreground` with a subtle primary accent on the periods/dots
- Fade-in animation consistent with the rest of the hero
- Responsive text sizing (smaller on mobile, larger on desktop)

## File to Modify

- **`src/components/Hero.tsx`** -- Add the quote element between the badge (line 18) and the headline (line 21), as a styled `<p>` tag with tracking and animation classes.
