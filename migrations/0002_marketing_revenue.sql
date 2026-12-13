CREATE TABLE leads (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT,
  practice_name TEXT,
  doctor_count INTEGER NOT NULL DEFAULT 1,
  specialty TEXT,
  monthly_claims INTEGER,
  est_recoverable_cents INTEGER NOT NULL DEFAULT 0,
  bonus_cents INTEGER NOT NULL DEFAULT 100000,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  referrer TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  ip TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX leads_created ON leads(created_at DESC);
CREATE INDEX leads_email ON leads(email);

CREATE TABLE funnel_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event TEXT NOT NULL,
  page TEXT,
  detail TEXT,
  utm_source TEXT,
  utm_campaign TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX funnel_events_event ON funnel_events(event, created_at DESC);

CREATE TABLE billing_events (
  id TEXT PRIMARY KEY,
  practice_id TEXT REFERENCES practices(id) ON DELETE SET NULL,
  stripe_session_id TEXT UNIQUE,
  stripe_customer_id TEXT,
  kind TEXT NOT NULL,
  amount_cents INTEGER NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'usd',
  status TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX billing_events_practice ON billing_events(practice_id, created_at DESC);
