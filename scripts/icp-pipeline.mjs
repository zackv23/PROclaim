// Nationwide 50-State Ideal Client DB CI/CD Pipeline (CMS NPPES -> WHO/WHERE/HOW Gap-Fill -> D1 SQL).
// Strictly public federal CMS NPPES organizational NPI-2 data (zero patient PHI).
import { writeFileSync } from "node:fs";
import { US_STATES } from "../src/campaigns.ts";
import { harvestNppesState } from "../src/icp.ts";

const targetStates = (process.env.ICP_STATES ? process.env.ICP_STATES.split(",") : [...US_STATES]).map((s) => s.trim().toUpperCase()).filter(Boolean);
const segments = (process.env.ICP_SEGMENTS || "Urgent Care,Family Medicine").split(",").map((s) => s.trim()).filter(Boolean);
const perState = Math.max(1, Math.min(25, Number(process.env.ICP_PER_STATE) || 8));
const outSql = process.env.ICP_SQL_OUT || "/tmp/proclaim-icp-seed.sql";

const byNpi = new Map();
const batchSize = 8;

for (const seg of segments) {
  for (let i = 0; i < targetStates.length; i += batchSize) {
    const chunk = targetStates.slice(i, i + batchSize);
    const res = await Promise.all(chunk.map((st) => harvestNppesState(st, seg, perState)));
    for (const list of res) {
      for (const rec of list) {
        if (!byNpi.has(rec.npi) || rec.icp_score > byNpi.get(rec.npi).icp_score) {
          byNpi.set(rec.npi, rec);
        }
      }
    }
  }
}

const records = [...byNpi.values()];
if (!records.length) {
  console.error("FAIL: 0 records harvested from CMS NPPES");
  process.exit(1);
}

// Quality assertions (CI gate)
const statesCovered = new Set(records.map((r) => r.state));
const invalidNpi = records.filter((r) => !/^\d{10}$/.test(r.npi));
if (invalidNpi.length) {
  console.error("FAIL: invalid NPIs detected:", invalidNpi.length);
  process.exit(1);
}

const q = (v) => `'${String(v ?? "").replace(/'/g, "''")}'`;
const sqlLines = records.map((c) =>
  `INSERT INTO icp_clients (npi,organization_name,segment,taxonomy_code,taxonomy_desc,address_line1,city,state,zip,region,phone,decision_maker_name,decision_maker_title,decision_maker_role,estimated_providers,icp_score,icp_tier,est_annual_recoverable_cents,credit_tier_cents,website,domain,best_email,email_confidence,preferred_channel,recommended_hook,gap_status,last_enriched_at) ` +
  `VALUES (${q(c.npi)},${q(c.organization_name)},${q(c.segment)},${q(c.taxonomy_code)},${q(c.taxonomy_desc)},${q(c.address_line1)},${q(c.city)},${q(c.state)},${q(c.zip)},${q(c.region)},${q(c.phone)},${q(c.decision_maker_name)},${q(c.decision_maker_title)},${q(c.decision_maker_role)},${c.estimated_providers},${c.icp_score},${q(c.icp_tier)},${c.est_annual_recoverable_cents},${c.credit_tier_cents},${q(c.website)},${q(c.domain)},${q(c.best_email)},${q(c.email_confidence)},${q(c.preferred_channel)},${q(c.recommended_hook)},${q(c.gap_status)},datetime('now')) ` +
  `ON CONFLICT(npi) DO UPDATE SET organization_name=excluded.organization_name, phone=CASE WHEN excluded.phone!='' THEN excluded.phone ELSE icp_clients.phone END, decision_maker_name=CASE WHEN excluded.decision_maker_name!='' THEN excluded.decision_maker_name ELSE icp_clients.decision_maker_name END, decision_maker_title=CASE WHEN excluded.decision_maker_title!='' THEN excluded.decision_maker_title ELSE icp_clients.decision_maker_title END, decision_maker_role=excluded.decision_maker_role, icp_score=excluded.icp_score, icp_tier=excluded.icp_tier, recommended_hook=excluded.recommended_hook, last_enriched_at=datetime('now'), updated_at=datetime('now');`
);

const runId = `ci-${Date.now()}`;
const hasWho = records.filter((r) => r.decision_maker_name).length;
const hasPhone = records.filter((r) => r.phone).length;
const tierA = records.filter((r) => r.icp_tier === "A").length;
const tierB = records.filter((r) => r.icp_tier === "B").length;
const pipelineUsd = Math.round(records.reduce((s, r) => s + r.est_annual_recoverable_cents, 0) / 100);

sqlLines.push(
  `INSERT INTO client_db_runs (id,run_type,states_processed,records_upserted,gaps_filled) VALUES (${q(runId)},'ci_50state_harvest',${q(`${statesCovered.size}_STATES`)},${records.length},${hasWho});`
);

writeFileSync(outSql, sqlLines.join("\n") + "\n", "utf8");
console.log(JSON.stringify({
  ok: true,
  total_clients: records.length,
  states_covered: statesCovered.size,
  segments,
  tier_a: tierA,
  tier_b: tierB,
  who_filled: hasWho,
  who_pct: Math.round((hasWho / records.length) * 100),
  phone_filled: hasPhone,
  phone_pct: Math.round((hasPhone / records.length) * 100),
  est_pipeline_usd: pipelineUsd,
  sql_file: outSql,
}, null, 2));
