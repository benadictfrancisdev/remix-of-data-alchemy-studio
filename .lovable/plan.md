

# Fix 404 Error on Vercel for `/auth` Route

## Problem
Your site at `www.spaceforge.in` is hosted on Vercel, but navigating directly to `/auth` (or any route other than `/`) returns a Vercel 404 error. This happens because Vercel tries to find an actual file at `/auth/index.html`, which doesn't exist -- your app is a Single Page Application (SPA) where all routes are handled by a single `index.html` file.

## Solution
Create a `vercel.json` configuration file that tells Vercel to serve `index.html` for all routes.

## Technical Details

### Step 1: Create `vercel.json` in the project root
Add a rewrite rule so every URL path serves `index.html`, allowing React Router to handle routing client-side:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Step 2: Redeploy on Vercel
After this file is added and pushed, Vercel will pick up the config on the next deployment. All routes (`/auth`, `/data-agent`, etc.) will then load your app correctly.

### Why This Works
- React apps use client-side routing -- there's only one HTML file
- Without the rewrite rule, Vercel looks for a physical file matching the URL path and returns 404 when it doesn't find one
- The rewrite tells Vercel: "No matter what path is requested, serve `index.html` and let the JavaScript router decide what to show"

