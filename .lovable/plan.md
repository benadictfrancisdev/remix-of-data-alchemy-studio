

## Plan: Fix Credit System, Payment Flow, and End-to-End Testing

### Problems Identified

1. **Credit values mismatch** between edge function and Pricing page:
   - Edge function `PLAN_CREDITS`: standard=500, micro=100, power=500, hyper=2000
   - Pricing page: standard=300, micro=120, power=1500, hyper=3000
   - These must be synchronized

2. **RLS policies block client reads**: `user_credits` RLS uses `auth.uid()` (Supabase Auth), but the app uses Firebase Auth. Client-side reads via `useCredits` will always fail because the Supabase session is anonymous. The edge function uses service role (correct), but the client hook also attempts direct reads.

3. **useCredits hook** already correctly fetches via the edge function (not direct table query), so RLS isn't blocking the credit fetch itself. However, the RLS policies with `RESTRICTIVE` mode mean even the service role `ALL` policy combined with restrictive user policies could cause issues.

4. **No credit deduction on AI calls**: The `data-agent` edge function does not deduct credits after AI calls. Users can use features without spending credits.

### Changes

#### 1. Sync credit values in `razorpay-payment` edge function
Update `PLAN_CREDITS` to match the pricing page:
```
free: 50, standard: 300, pro: 1500, team: 4000
micro: 120, power: 1500, hyper: 3000
```
Remove the unused `stellar` and `enterprise` entries.

#### 2. Fix RLS policies on `user_credits`
Change the restrictive (`RESTRICTIVE`) policies to permissive (`PERMISSIVE`), or better: since all credit operations go through the edge function (service role), ensure the service role policy works. The issue is that `RESTRICTIVE` policies require ALL to pass -- the service role `ALL` policy passes, but the user-scoped policies fail for service role because `auth.uid()` returns null. 

**Fix**: Run a migration to drop the restrictive user-scoped policies and recreate as permissive, or change the service role policy to permissive so it actually works.

#### 3. Add credit deduction to `data-agent` edge function
After each successful AI call, invoke the `user_credits` table via service role to deduct credits based on the tier used:
- Lite actions: 1 credit
- Flash actions: 2 credits  
- Pro actions: 3-5 credits

Also add a pre-check: if balance < cost, return an error telling the user to top up.

#### 4. Update `useCredits` hook for robustness
Add error handling so if the edge function returns no credits, default to `{ balance: 50, planSlug: "free", monthlyCredits: 50 }` for new users (the edge function already auto-provisions, but add client-side safety).

#### 5. Verify payment flow end-to-end
- `create-order` → Razorpay checkout → `verify-payment` → credits updated
- Top-up flow: micro/power/hyper add correct credits
- Subscription flow: plan upgrade sets correct monthly_credits and plan_slug
- Cancel flow: revert to free tier with 50 monthly credits

### Technical Details

**Files to modify:**
- `supabase/functions/razorpay-payment/index.ts` -- fix PLAN_CREDITS values
- `supabase/functions/data-agent/index.ts` -- add credit check + deduction after AI calls
- `src/hooks/useCredits.tsx` -- add fallback defaults
- Database migration: fix RLS policies on `user_credits` (change RESTRICTIVE to PERMISSIVE for service role)

**Migration SQL:**
```sql
-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Service role manages credits" ON public.user_credits;
DROP POLICY IF EXISTS "Users can view own credits" ON public.user_credits;
DROP POLICY IF EXISTS "Users can insert own credits" ON public.user_credits;
DROP POLICY IF EXISTS "Users can update own credits" ON public.user_credits;

-- Recreate as permissive for service role (all operations go through edge functions)
CREATE POLICY "Service role full access"
ON public.user_credits FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Permissive read for authenticated users (optional, for future Supabase Auth migration)
CREATE POLICY "Users can view own credits"
ON public.user_credits FOR SELECT
TO authenticated
USING ((auth.uid())::text = user_id);
```

