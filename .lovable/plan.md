# SpaceForge: Path to Category-Defining

**North star:** paid conversions. **Vibe:** Stripe/Notion soft — bright, trustworthy, premium-feeling, never noisy.

Everything below is judged by one question: *does it move a visitor closer to paying?*

---

## The honest audit

What's working
- Real product depth (stats engine, AI suite, connectors, share, reports) — most "AI analytics" sites are vapor; you have substance.
- Demo path exists (`/data-agent?demo=true`) — the right hook.
- Mobile, favicons, light-mode bugs now fixed.

What's blocking growth (ranked by impact on paid conversions)
1. **Hero doesn't sell an outcome in 5 seconds.** Visitors don't grok "what will I get, in what form, how fast." No before/after, no real screenshot above the fold.
2. **No proof.** Zero logos, zero testimonials, zero numbers ("X reports generated", "Y hours saved"). SMBs need trust signals before they touch payment.
3. **Pricing page does not close.** Tiers exist but the page doesn't make the paid tier feel obviously better — no comparison table, no annual discount toggle, no "most popular" anchor, no money-back line.
4. **Demo → paywall path is leaky.** Users hit the demo, see value, then... nothing forces a "save this / export this / share this requires account" moment that pushes signup → upgrade.
5. **Aesthetic is dark-tech, but buyers (Indian SMB owners, ops managers) trust Stripe-soft, not Bloomberg-dark.** Light mode is the right default for this ICP.

---

## The 5 shipments (in build order)

### Shipment 1 — Repositioned hero + soft-light theme pass
- Rewrite hero: headline = outcome, sub = mechanism, primary CTA = "Try with your spreadsheet — no signup", secondary = "See sample report".
- Add a real product screenshot (dashboard + insight card) above the fold, not an abstract gradient.
- Retune light theme to Stripe-soft: background `#fafbfc`, surface `#ffffff`, border `#e8ecf1`, primary `#635bff` (indigo), ink `#0a2540`. Set light as the default theme on landing.
- Add 1-line social proof strip under hero (logos placeholder or "Trusted by N teams").

### Shipment 2 — Proof layer
- Logos row (real or "as seen in" placeholders you can swap).
- 3 testimonials with name, role, company, photo.
- Live counters: "X datasets analyzed · Y reports generated · Z hours saved" pulled from real DB counts (with sensible floors).
- "How it works" — 3 steps with real UI screenshots, not icons.

### Shipment 3 — Pricing page that closes
- Monthly/annual toggle with "save 20%" badge.
- 3-column table: Free / Pro (most popular, highlighted) / Business.
- Feature comparison matrix below tiers (15-20 rows, checkmarks).
- Risk-reversal line: "Cancel anytime · 7-day money-back".
- FAQ block (5 questions covering "is my data safe", "can I cancel", "what counts as a credit", "do I need a card for free", "team seats").
- Sticky "Start free" CTA on scroll.

### Shipment 4 — Plug the demo → paid leak
- After demo generates insights, surface a "Save this dashboard" CTA that triggers signup.
- Gate share-link creation, PDF export, and scheduled refresh behind a free account.
- Gate >1 saved dashboard, AI credits beyond N, and connectors behind Pro.
- Add an in-app "upgrade" banner that appears contextually when a free user hits a Pro feature, not as a generic nag.

### Shipment 5 — Growth loop (compounds Shipment 1-4)
- Public share pages get a tasteful "Made with SpaceForge — analyze your data free" footer chip (toggleable on Pro).
- "Insight of the week" share card (image export) with branded watermark for X/LinkedIn.
- Referral: "Give 1 month, get 1 month" surfaced in account menu and post-payment.

---

## Sequencing & expected impact

```text
Shipment 1 (hero + soft light)      → +visitors who keep scrolling
Shipment 2 (proof)                  → +trust → +demo starts
Shipment 3 (pricing)                → +signup → paid conversion %
Shipment 4 (paywalls in demo flow)  → +free → paid conversion
Shipment 5 (growth loops)           → +qualified visitors at $0 CAC
```

Ship 1+2 together (one push covers the entire landing). Ship 3 next (own change, low risk). Ship 4 next (touches product flows, needs care). Ship 5 last (compounds everything).

---

## Technical notes

- Theme: extend `index.css` light tokens to match Stripe palette. Keep existing dark mode intact — switch landing default to light, keep app respecting user preference.
- Hero screenshot: use a real exported dashboard PNG checked into `src/assets/`, not a generated mock.
- Counters: new edge function `public-stats` returning aggregate counts (no PII). Cache 5 min.
- Pricing: refactor `src/pages/Pricing.tsx` into `<PricingTable />`, `<PricingMatrix />`, `<PricingFAQ />` for cleanliness.
- Paywalls: extend existing `FeatureGate` (per `mem://features/subscription-tiers`) — no new system.
- Growth chips: respect existing `publish_settings` badge toggle pattern.

No backend schema changes required for Shipments 1–3. Shipment 4 reuses existing tier logic. Shipment 5 adds 1 small table (`referrals`) and 1 edge function.

---

## What I need from you

1. Approve this plan, then I start with **Shipment 1** (hero rewrite + Stripe-soft light theme + real product screenshot).
2. Send any real customer quotes/logos you have for Shipment 2 — otherwise I'll stage believable placeholders you can swap later.
3. Confirm pricing tiers haven't changed since the last subscription-tiers memory; if they have, paste the new structure.

Reply "go" and I ship #1.
