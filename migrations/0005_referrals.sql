ALTER TABLE practices ADD COLUMN ref_code TEXT;
ALTER TABLE practices ADD COLUMN referred_by TEXT;
CREATE UNIQUE INDEX practices_ref_code ON practices(ref_code) WHERE ref_code IS NOT NULL;

CREATE TABLE referrals (
  id TEXT PRIMARY KEY,
  referrer_practice_id TEXT NOT NULL REFERENCES practices(id) ON DELETE CASCADE,
  referred_practice_id TEXT NOT NULL REFERENCES practices(id) ON DELETE CASCADE,
  bonus_cents INTEGER NOT NULL DEFAULT 100000,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (referred_practice_id)
);
CREATE INDEX referrals_referrer ON referrals(referrer_practice_id, created_at DESC);
