

# Update Razorpay Payment API — Full Overhaul

## Overview
Comprehensive update to the `razorpay-payment` edge function adding 4 new actions, improving security, and building a payment history UI.

## Changes

### 1. Edge Function (`supabase/functions/razorpay-payment/index.ts`)

**New actions** added alongside existing `create-order` and `verify-payment`:

- **`payment-history`** — Returns user's payments + active subscription info
- **`cancel-subscription`** — Marks active subscription as `cancelled`, sets `expires_at` to now
- **`refund`** — Calls Razorpay Refund API (`POST /v1/payments/{id}/refund`), updates payment status to `refunded`, rolls back credits
- **`subscription-status`** — Returns current plan, expiry, credits balance

**Security & error handling improvements:**
- Switch auth from `getUser()` to `getClaims()` per best practices
- Add idempotency: check if order already exists before creating duplicate
- Add rate limiting via existing `check_rate_limit` DB function (10 orders/hour)
- Validate all input fields (plan_slug whitelist, required fields check)
- Structured error responses with error codes: `{ error: string, code: string }`
- Wrap all DB operations in try/catch with specific error messages

**Bug fixes:**
- CORS headers missing `x-supabase-client-platform` and related headers — update to match recommended pattern
- `user_id` stored as `uuid` in edge function but `text` in some tables — ensure consistent casting

### 2. Client Hook (`src/hooks/useRazorpay.tsx`)

Add new methods:
- `getPaymentHistory()` — fetches payment + subscription history
- `cancelSubscription(subscriptionId)` — calls cancel action
- `requestRefund(paymentId)` — calls refund action
- `getSubscriptionStatus()` — returns current active plan

### 3. Payment History UI

Create `src/components/data-agent/PaymentHistory.tsx`:
- Table showing past payments (date, amount, status, plan)
- Active subscription card with expiry countdown
- Cancel subscription button with confirmation dialog
- Refund request button (for payments within 7 days)

Integrate into the DataAgent page sidebar or as a settings tab.

### 4. No database changes needed
All required tables (`payments`, `user_subscriptions`, `user_credits`, `credit_transactions`) already exist with the right columns.

## Files

| File | Action |
|---|---|
| `supabase/functions/razorpay-payment/index.ts` | Major rewrite — add 4 actions, security, validation |
| `src/hooks/useRazorpay.tsx` | Add history, cancel, refund, status methods |
| `src/components/data-agent/PaymentHistory.tsx` | New — payment history + subscription management UI |
| `src/pages/DataAgent.tsx` | Add PaymentHistory tab/access point |

