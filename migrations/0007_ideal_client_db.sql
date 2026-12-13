CREATE TABLE icp_clients (
  npi TEXT PRIMARY KEY,
  organization_name TEXT NOT NULL,
  segment TEXT NOT NULL,
  taxonomy_code TEXT,
  taxonomy_desc TEXT,
  address_line1 TEXT,
  city TEXT,
  state TEXT NOT NULL,
  zip TEXT,
  region TEXT NOT NULL,
  phone TEXT,
  decision_maker_name TEXT,
  decision_maker_title TEXT,
  decision_maker_role TEXT,
  estimated_providers INTEGER NOT NULL DEFAULT 3,
  icp_score INTEGER NOT NULL DEFAULT 50,
  icp_tier TEXT NOT NULL DEFAULT 'B',
  est_annual_recoverable_cents INTEGER NOT NULL DEFAULT 0,
  credit_tier_cents INTEGER NOT NULL DEFAULT 500000,
  website TEXT,
  domain TEXT,
  best_email TEXT,
  email_confidence TEXT NOT NULL DEFAULT 'missing',
  preferred_channel TEXT NOT NULL DEFAULT 'call_plus_email',
  recommended_hook TEXT,
  gap_status TEXT NOT NULL DEFAULT 'needs_email',
  outreach_stage TEXT NOT NULL DEFAULT 'new',
  notes TEXT,
  last_enriched_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX icp_clients_state_tier ON icp_clients(state, icp_tier, icp_score DESC);
CREATE INDEX icp_clients_gap_stage ON icp_clients(gap_status, outreach_stage);
CREATE INDEX icp_clients_segment ON icp_clients(segment, icp_score DESC);

CREATE TABLE client_db_runs (
  id TEXT PRIMARY KEY,
  run_type TEXT NOT NULL,
  states_processed TEXT,
  records_upserted INTEGER NOT NULL DEFAULT 0,
  gaps_filled INTEGER NOT NULL DEFAULT 0,
  enrolled_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
