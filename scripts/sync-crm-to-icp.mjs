// Sync verified B2B CRM accounts (marketing/crm/proclaim_monday_crm.csv) into D1 icp_clients.
// Eliminates the disconnect between local B2B CRM outreach lists (24+ verified emails) and live D1.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { computeWhoWhereHow } from "../src/icp.ts";

const csvPath = process.env.CRM_CSV || resolve(process.cwd(), "marketing/crm/proclaim_monday_crm.csv");
const outSql = process.env.CRM_SQL_OUT || "/tmp/proclaim-crm-seed.sql";

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", inQ = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') { inQ = false; }
      else { field += ch; }
    } else {
      if (ch === '"') inQ = true;
      else if (ch === ",") { row.push(field.trim()); field = ""; }
      else if (ch === "\n") { row.push(field.trim()); if (row.some(Boolean)) rows.push(row); row = []; field = ""; }
      else if (ch !== "\r") { field += ch; }
    }
  }
  if (field.length || row.length) { row.push(field.trim()); if (row.some(Boolean)) rows.push(row); }
  const headers = rows.shift() || [];
  return rows.map((r) => Object.fromEntries(headers.map((h, idx) => [h, r[idx] ?? ""])));
}

function parseLocation(loc) {
  const parts = String(loc || "").split(",").map((s) => s.trim());
  const state = (parts[parts.length - 1] || "US").toUpperCase().slice(0, 2);
  const city = parts.slice(0, -1).join(", ") || "";
  return { city, state: /^[A-Z]{2}$/.test(state) ? state : "CA" };
}

function extractDomain(url) {
  try { return new URL(url).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; }
}

const rawRows = parseCsv(readFileSync(csvPath, "utf8"));
if (!rawRows.length) {
  console.error("FAIL: CRM CSV is empty:", csvPath);
  process.exit(1);
}

const records = rawRows.map((r, idx) => {
  const npi = `CRM-${String(idx + 1).padStart(3, "0")}`;
  const { city, state } = parseLocation(r["HQ Location"]);
  const website = r["Website"] || "";
  const domain = extractDomain(website);
  const email = (r["Email"] || "").trim().toLowerCase();
  const segment = r["Segment"] || "RCM / Billing Company";
  const persona = r["Target Persona"] || "VP Revenue Cycle";
  const providers = /EHR|RCM/i.test(segment) ? 15 : 10;
  const computed = computeWhoWhereHow({
    npi,
    organization_name: r["Name"],
    segment,
    taxonomy_code: "CRM-B2B",
    taxonomy_desc: segment,
    address_line1: r["Contact / Partner Portal URL"] || website,
    city,
    state,
    zip: "",
    phone: r["Phone"] || "",
    decision_maker_name: persona,
    decision_maker_title: persona,
    estimated_providers: providers,
    website,
    domain,
    best_email: email,
    email_confidence: email ? "verified_site" : "missing",
  });
  // Preserve bespoke CRM hook when available
  if (r["Hook / Personalization Note"]) {
    computed.recommended_hook = r["Hook / Personalization Note"];
  }
  return computed;
});

const q = (v) => `'${String(v ?? "").replace(/'/g, "''")}'`;
const sqlLines = records.map((c) =>
  `INSERT INTO icp_clients (npi,organization_name,segment,taxonomy_code,taxonomy_desc,address_line1,city,state,zip,region,phone,decision_maker_name,decision_maker_title,decision_maker_role,estimated_providers,icp_score,icp_tier,est_annual_recoverable_cents,credit_tier_cents,website,domain,best_email,email_confidence,preferred_channel,recommended_hook,gap_status,last_enriched_at) ` +
  `VALUES (${q(c.npi)},${q(c.organization_name)},${q(c.segment)},${q(c.taxonomy_code)},${q(c.taxonomy_desc)},${q(c.address_line1)},${q(c.city)},${q(c.state)},${q(c.zip)},${q(c.region)},${q(c.phone)},${q(c.decision_maker_name)},${q(c.decision_maker_title)},${q(c.decision_maker_role)},${c.estimated_providers},${c.icp_score},${q(c.icp_tier)},${c.est_annual_recoverable_cents},${c.credit_tier_cents},${q(c.website)},${q(c.domain)},${q(c.best_email)},${q(c.email_confidence)},${q(c.preferred_channel)},${q(c.recommended_hook)},${q(c.gap_status)},datetime('now')) ` +
  `ON CONFLICT(npi) DO UPDATE SET ` +
  `organization_name=excluded.organization_name, segment=excluded.segment, city=excluded.city, state=excluded.state, region=excluded.region, ` +
  `phone=CASE WHEN excluded.phone!='' THEN excluded.phone ELSE icp_clients.phone END, ` +
  `decision_maker_name=excluded.decision_maker_name, decision_maker_title=excluded.decision_maker_title, decision_maker_role=excluded.decision_maker_role, ` +
  `website=CASE WHEN excluded.website!='' THEN excluded.website ELSE icp_clients.website END, ` +
  `domain=CASE WHEN excluded.domain!='' THEN excluded.domain ELSE icp_clients.domain END, ` +
  `best_email=CASE WHEN excluded.best_email!='' THEN excluded.best_email ELSE icp_clients.best_email END, ` +
  `email_confidence=CASE WHEN excluded.best_email!='' THEN excluded.email_confidence ELSE icp_clients.email_confidence END, ` +
  `preferred_channel=excluded.preferred_channel, recommended_hook=excluded.recommended_hook, gap_status=excluded.gap_status, ` +
  `icp_score=excluded.icp_score, icp_tier=excluded.icp_tier, last_enriched_at=datetime('now'), updated_at=datetime('now');`
);

const withEmail = records.filter((r) => r.best_email).length;
const withPhone = records.filter((r) => r.phone).length;
const tierA = records.filter((r) => r.icp_tier === "A").length;
const states = new Set(records.map((r) => r.state));

sqlLines.push(
  `INSERT INTO client_db_runs (id,run_type,states_processed,records_upserted,gaps_filled) VALUES (${q(`crm-${Date.now()}`)},'crm_b2b_sync',${q(`${states.size}_STATES`)},${records.length},${withEmail});`
);

writeFileSync(outSql, sqlLines.join("\n") + "\n", "utf8");
console.log(JSON.stringify({
  ok: true,
  crm_accounts: records.length,
  verified_emails: withEmail,
  verified_phones: withPhone,
  tier_a: tierA,
  states_covered: states.size,
  sql_file: outSql,
}, null, 2));
