
-- Update subscription_plans to match frontend Pricing.tsx
UPDATE subscription_plans SET price_usd = 4.99, annual_price_usd = 47.88, name = 'Starter' WHERE slug = 'standard';
UPDATE subscription_plans SET price_usd = 14.99, annual_price_usd = 143.88 WHERE slug = 'pro';
UPDATE subscription_plans SET price_usd = 29.99, annual_price_usd = 299.88 WHERE slug = 'team';
