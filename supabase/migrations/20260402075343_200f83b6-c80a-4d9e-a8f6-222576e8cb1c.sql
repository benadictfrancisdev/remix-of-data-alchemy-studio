-- Update subscription plans with competitive pricing
UPDATE public.subscription_plans SET 
  name = 'Starter',
  price_inr = 399,
  price_usd = 4.99,
  annual_price_usd = 3.99,
  duration_hours = 720,
  features = '["5 datasets/mo", "Up to 25,000 rows", "10 AI reports/mo", "Dashboard generation", "NLP engine (10/mo)", "Predictive insights (3/mo)"]'::jsonb,
  limits = '{"max_datasets": 5, "max_rows": 25000, "ai_queries": 200, "report_downloads": 10}'::jsonb
WHERE slug = 'daily-pass';

UPDATE public.subscription_plans SET
  name = 'Pro',
  slug = 'pro',
  price_inr = 1199,
  price_usd = 14.99,
  annual_price_usd = 11.99,
  duration_hours = 720,
  features = '["20 datasets/mo", "Up to 150,000 rows", "30 AI reports/mo", "Full dashboard generation", "Unlimited dashboards", "All cognitive engines", "Advanced predictive analytics"]'::jsonb,
  limits = '{"max_datasets": 20, "max_rows": 150000, "ai_queries": 800, "report_downloads": 30}'::jsonb
WHERE slug = 'monthly-pro';

-- Insert Starter (standard) and Team plans if not existing
INSERT INTO public.subscription_plans (name, slug, price_inr, price_usd, annual_price_usd, duration_hours, features, limits, is_active)
VALUES (
  'Team / Business',
  'team',
  2399,
  29.99,
  24.99,
  720,
  '["Everything in Pro", "50+ datasets/mo", "Up to 500,000 rows", "3-user collaboration", "60 AI reports/mo", "Team workspace", "Custom AI models", "API integrations", "Priority processing"]'::jsonb,
  '{"max_datasets": 50, "max_rows": 500000, "ai_queries": 2000, "report_downloads": 60}'::jsonb,
  true
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  price_inr = EXCLUDED.price_inr,
  price_usd = EXCLUDED.price_usd,
  annual_price_usd = EXCLUDED.annual_price_usd,
  features = EXCLUDED.features,
  limits = EXCLUDED.limits;

-- Update daily-pass slug to standard
UPDATE public.subscription_plans SET slug = 'standard' WHERE slug = 'daily-pass';