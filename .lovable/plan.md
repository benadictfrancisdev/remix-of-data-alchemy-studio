## Problem

Refreshing `https://www.spaceforge.in/data-agent` (or any non-root route) on Vercel returns a `404: NOT_FOUND` error from Vercel's edge — the request never reaches the React app.

## Root cause

The current `vercel.json` combines two settings that conflict:

1. `"cleanUrls": true` — tells Vercel to look for a static file like `data-agent.html` first. None exists in the Vite build output (only `index.html`), so Vercel returns 404 before any rewrite runs.
2. The negative-lookahead rewrite `"/((?!.*\\.).*)"` is fragile and, combined with `cleanUrls`, doesn't reliably catch `/data-agent`.

The local dev server works because Vite has its own SPA fallback. Production on Vercel does not, until `vercel.json` is fixed.

## Fix

Replace `vercel.json` with the standard, reliable Vite + Vercel SPA configuration:

- Remove `cleanUrls` (Vite SPA does not use per-page HTML files).
- Use a simple catch-all rewrite: `/(.*)` → `/index.html`. Vercel always serves real static assets (JS, CSS, images, `sitemap.xml`, `robots.txt`) before applying the rewrite, so this is safe.
- Keep the existing headers for `sitemap.xml`, `robots.txt`, and `/assets/*` caching.

### New `vercel.json`

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ],
  "headers": [
    { "source": "/sitemap.xml", "headers": [
      { "key": "Content-Type", "value": "application/xml" },
      { "key": "Cache-Control", "value": "public, max-age=3600, must-revalidate" }
    ]},
    { "source": "/robots.txt", "headers": [
      { "key": "Content-Type", "value": "text/plain" },
      { "key": "Cache-Control", "value": "public, max-age=3600, must-revalidate" }
    ]},
    { "source": "/assets/(.*)", "headers": [
      { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
    ]}
  ]
}
```

## Verification (after Vercel redeploys)

- `https://www.spaceforge.in/` loads the home page.
- `https://www.spaceforge.in/data-agent` loads directly on refresh (no 404).
- `https://www.spaceforge.in/pricing`, `/docs`, `/about` load directly.
- `https://www.spaceforge.in/sitemap.xml` and `/robots.txt` return the correct content with the right `Content-Type`.

## Note on deployment

The change must be picked up by Vercel. After Lovable pushes the file, Vercel will auto-redeploy from the connected Git source. If it doesn't auto-deploy, trigger a redeploy manually from the Vercel dashboard.

`index.html` itself is correct — no changes needed there.
