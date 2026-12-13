CREATE TABLE campaigns (
  id TEXT PRIMARY KEY,
  practice_id TEXT NOT NULL REFERENCES practices(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  segment TEXT NOT NULL DEFAULT 'Urgent Care',
  states TEXT NOT NULL DEFAULT 'ALL',
  status TEXT NOT NULL DEFAULT 'draft',
  daily_cap INTEGER NOT NULL DEFAULT 50,
  sender_name TEXT NOT NULL DEFAULT 'Zack at PROclaim MCP',
  reply_to TEXT NOT NULL,
  physical_address TEXT NOT NULL DEFAULT 'PROclaim MCP · United States',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX campaigns_practice ON campaigns(practice_id, created_at DESC);

CREATE TABLE campaign_prospects (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  first_name TEXT,
  practice_name TEXT,
  state TEXT,
  city TEXT,
  npi TEXT,
  specialty TEXT,
  doctor_count INTEGER NOT NULL DEFAULT 3,
  status TEXT NOT NULL DEFAULT 'queued',
  current_step INTEGER NOT NULL DEFAULT 0,
  next_send_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_sent_at TEXT,
  unsub_token TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (campaign_id, email)
);
CREATE INDEX prospects_due ON campaign_prospects(campaign_id, status, next_send_at);

CREATE TABLE email_sends (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  prospect_id TEXT NOT NULL REFERENCES campaign_prospects(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL,
  subject TEXT NOT NULL,
  provider_id TEXT,
  status TEXT NOT NULL DEFAULT 'sent',
  error TEXT,
  opened_at TEXT,
  clicked_at TEXT,
  sent_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX sends_campaign ON email_sends(campaign_id, sent_at DESC);

CREATE TABLE unsubscribes (
  email TEXT PRIMARY KEY,
  reason TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
