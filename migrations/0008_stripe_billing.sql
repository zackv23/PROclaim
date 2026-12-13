ALTER TABLE practices ADD COLUMN stripe_customer_id TEXT;
ALTER TABLE practices ADD COLUMN stripe_subscription_id TEXT;
ALTER TABLE practices ADD COLUMN billing_plan TEXT NOT NULL DEFAULT 'success_fee';
ALTER TABLE practices ADD COLUMN payment_method_status TEXT NOT NULL DEFAULT 'none';
CREATE INDEX practices_stripe_customer ON practices(stripe_customer_id) WHERE stripe_customer_id IS NOT NULL;
