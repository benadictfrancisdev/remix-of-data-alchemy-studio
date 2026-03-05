## Plan: Full Pricing Page with Razorpay Payments, Credit System, and Feature Gating

This is a large implementation covering: pricing page UI, database schema for credits, Razorpay payment edge function, and a credit-tracking hook.

---

### 1. Database Migration — Update Plans & Add Credit System

**Migration SQL** to:

- Delete existing `subscription_plans` rows and insert the 5 correct plans from the PDF:


| Plan       | Monthly | Annual | Datasets | Rows    | Cols | Reports | Credits  | Seats |
| ---------- | ------- | ------ | -------- | ------- | ---- | ------- | -------- | ----- |
| Free       | $0      | $0     | 5        | 10,000  | 20   | 5/mo    | 50/mo    | 1     |
| Standard   | $19.99  | $15.99 | 10       | 50,000  | 40   | 25/mo   | 500/mo   | 1     |
| Pro        | $49.99  | $39.99 | 30       | 250,000 | 75   | 60/mo   | 1,500/mo | 1     |
| Team       | $89.99  | $71.99 | 60       | 500,000 | 100  | 150/mo  | 4,000/mo | 2     |
| Enterprise | $0      | $0     | -1       | -1      | -1   | -1      | -1       | -1    |


- Add `annual_price_usd` column to `subscription_plans`
- Create `user_credits` table: `user_id text PK, balance int default 0, plan_slug text, updated_at timestamptz`
- Create `credit_transactions` table: `id uuid PK, user_id text, amount int, action text, feature text, created_at timestamptz`
- Create `credit_topups` table with the 4 top-up packs (Micro $10/100cr, Power $45/500cr, Hyper $160/2000cr, Stellar $700/10000cr)
- RLS on all new tables for authenticated users

### 2. Pricing Page — `src/pages/Pricing.tsx`

A full-page pricing UI with:

- **Monthly / Annual toggle** — annual shows ~20% discount with "Save 20%" badge
- **5 plan cards**: Free, Standard, **Pro (highlighted as "Most Popular")**, Team, Enterprise
- Each card shows: price, datasets, rows (hidden as "medium/large" publicly), reports, credits, seats
- **Role-specific feature tables** below — 4 tabs (Analyst, Scientist, Founder, Organization) showing the exact feature limits from the PDF:

**Analyst features per plan:**


| Feature            | Free   | Standard | Pro | Team | Enterprise |
| ------------------ | ------ | -------- | --- | ---- | ---------- |
| NLP Engine         | 3/mo   | 10/mo    | ✓   | ✓    | ✓          |
| Statistics         | Basic  | ✓        | ✓   | ✓    | ✓          |
| Hypothesis         | —      | 5/mo     | ✓   | ✓    | ✓          |
| Predict            | —      | 3/mo     | ✓   | ✓    | ✓          |
| ML Workbench       | —      | ✓        | ✓   | ✓    | ✓          |
| Causal Model       | —      | ✓        | ✓   | ✓    | ✓          |
| Dashboard          | 1      | 3        | ✓   | ✓    | ✓          |
| Charts             | Basic  | ✓        | ✓   | ✓    | ✓          |
| Auto Dashboard     | —      | ✓        | ✓   | ✓    | ✓          |
| Live Stream        | —      | ✓        | ✓   | ✓    | ✓          |
| Insight Engine     | 5/mo   | 15/mo    | ✓   | ✓    | ✓          |
| Narratives         | 3/mo   | 10/mo    | ✓   | ✓    | ✓          |
| Trust Layer        | —      | ✓        | ✓   | ✓    | ✓          |
| SQL Forge          | 10q/mo | 50q/mo   | ✓   | ✓    | ✓          |
| Stakeholder Report | 1/mo   | 5/mo     | ✓   | ✓    | ✓          |
| Full Report        | 1/mo   | 5/mo     | ✓   | ✓    | ✓          |
| Chat Export        | 5/mo   | ✓        | ✓   | ✓    | ✓          |


(Same structure for Scientist, Founder, Organization tabs — using the exact limits from the PDF)

- **"Buy Now" buttons** on each plan card — Free gets "Get Started", Pro gets "Buy Now" with accent styling
- **Top-Up Credits section** below plans: 4 packs (Micro, Power, Hyper, Stellar)
- **SpaceBackground** behind the page, Navbar at top

### 3. Razorpay Payment Edge Function — `supabase/functions/razorpay-payment/index.ts`

Two actions:

- `create-order`: Creates a Razorpay order using `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` secrets. Returns `order_id` to frontend.
- `verify-payment`: Verifies signature using HMAC SHA256. On success: updates `user_subscriptions`, inserts into `payments`, sets `user_credits.balance` to plan credits.

Secrets needed: `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` — will be requested via `add_secret` tool. The function will be ready to work once the user uploads the keys.

### 4. Razorpay Frontend Hook — `src/hooks/useRazorpay.tsx`

- Loads Razorpay checkout script dynamically
- `openCheckout(planSlug, isAnnual)` — calls the edge function to create order, opens Razorpay modal, on success calls verify endpoint
- Handles success/failure toasts
- Works with `RAZORPAY_KEY_ID` from a non-secret env var (publishable key)

### 5. Credit System Hook — `src/hooks/useCredits.tsx`

- Fetches user's current credit balance from `user_credits`
- `deductCredits(amount, feature)` — decrements balance, logs to `credit_transactions`
- `getFeatureLimit(feature, planSlug, mode)` — returns the limit for the feature based on plan and cognitive mode
- Used by data-agent components to check before running AI features

### 6. Route & Navigation

- Add `/pricing` route in `App.tsx`
- Add "Pricing" link in `Navbar.tsx`

### 7. Config

- Add `[functions.razorpay-payment]` with `verify_jwt = false` to `supabase/config.toml`

---

### Files Summary


| File                                           | Action                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `supabase/config.toml`                         | Add razorpay-payment function config                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| DB Migration                                   | New tables + updated plans data                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `src/pages/Pricing.tsx`                        | **Create** — Full pricing page                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `src/hooks/useRazorpay.tsx`                    | **Create** — Razorpay checkout hook                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/hooks/useCredits.tsx`                     | **Create** — Credit balance/deduction hook                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `supabase/functions/razorpay-payment/index.ts` | **Create** — Order creation + verification                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/App.tsx`                                  | Add /pricing route from the pdf take the four pricing plans and the four featuristic cognitive lens mode where add monthly and annual subscription comparison and highlight pro as the best seller and add buy now and setup the full credit system for the userlogin and full backend setup list all these features such as NLP engine , predict etc in each plan and add topup plan that price also i have included where my pricing features and payment plan and pricing buiuld workflow through the razorpay where create a secret key for razorpay payments i will upload it later but now add all the features i listed important dont mention that we used gemini where finish this full plan and excecute when i upload the two razorpay api codes in the secret code in lovable it should start work where list all the features that i mentioned for each plan such as specific example : analyst role -> - NLP Engine- Statistics- Hypothesis- Predict- ML Workbench- Casual Modelike the above add the features for all |
