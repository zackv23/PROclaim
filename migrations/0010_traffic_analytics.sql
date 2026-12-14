-- Privacy-preserving web traffic & visitor attribution on funnel_events (zero PII: daily salted hash only).
ALTER TABLE funnel_events ADD COLUMN visitor_hash TEXT;
ALTER TABLE funnel_events ADD COLUMN referrer TEXT;
ALTER TABLE funnel_events ADD COLUMN country TEXT;
ALTER TABLE funnel_events ADD COLUMN is_bot INTEGER NOT NULL DEFAULT 0;
ALTER TABLE funnel_events ADD COLUMN ua_family TEXT;
CREATE INDEX IF NOT EXISTS funnel_events_created ON funnel_events(created_at DESC);
CREATE INDEX IF NOT EXISTS funnel_events_visitor ON funnel_events(visitor_hash, created_at DESC);
