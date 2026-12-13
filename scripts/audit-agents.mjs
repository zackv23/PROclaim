// Unified audit for PROclaim MCP marketing agents, local daemons, pricing drift, CRM sync & live deliverability.
import { execSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const liveUrl = (process.env.LIVE_URL || "https://proclaim.zvalos.workers.dev").replace(/\/$/, "");

function sh(cmd) {
  try { return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); }
  catch { return ""; }
}

// 1. Running marketing/dev processes
const ps = sh("ps aux");
const procs = ps.split("\n").filter((l) =>
  /teams_20_daemon.*proclaim|MarketingEngine\/agent_|wrangler dev/i.test(l) && !/grep|audit-agents/i.test(l)
).map((l) => {
  const parts = l.trim().split(/\s+/);
  return { pid: parts[1], cpu: parts[2], mem: parts[3], cmd: parts.slice(10).join(" ").slice(0, 120) };
});

// 2. Pricing drift scan across local marketing agent outputs vs live Stripe ($499 one-time, $299/mo Enterprise, 3%/1/3 success fee)
const driftPatterns = [
  { label: "legacy_$1999_mo", re: /\$1,999\/mo/i },
  { label: "legacy_$4500_mo", re: /\$4,500\+?\/mo/i },
  { label: "legacy_$499_mo_recurring", re: /\$499\/mo/i },
];
const driftHits = [];
for (const rel of ["marketing/agent_drops", "marketing/24x7_teams"]) {
  const dir = resolve(root, rel);
  if (!existsSync(dir)) continue;
  const walk = (d) => {
    for (const ent of readdirSync(d, { withFileTypes: true })) {
      const full = join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(md|json|txt)$/i.test(ent.name)) {
        const txt = readFileSync(full, "utf8");
        for (const p of driftPatterns) {
          if (p.re.test(txt)) {
            driftHits.push({ file: full.replace(root + "/", ""), issue: p.label });
            break;
          }
        }
      }
    }
  };
  walk(dir);
}

// 3. Git cleanliness check (ensures 24x7 daemon heartbeats no longer dirty repo)
const gitDirty = sh("git status --porcelain").split("\n").filter(Boolean);
const heartbeatDirty = gitDirty.filter((l) => /marketing\/(24x7_teams|agent_drops)\//.test(l));

// 4. CRM CSV inventory
const crmPath = resolve(root, "marketing/crm/proclaim_monday_crm.csv");
let crmRows = 0, crmEmails = 0;
if (existsSync(crmPath)) {
  const lines = readFileSync(crmPath, "utf8").split(/\r?\n/).filter(Boolean).slice(1);
  crmRows = lines.length;
  crmEmails = lines.filter((l) => /@[a-z0-9.-]+\.[a-z]{2,}/i.test(l)).length;
}

// 5. Live Worker health & deliverability check
let liveHealth = null;
try {
  const r = await fetch(liveUrl + "/api/health");
  if (r.ok) liveHealth = await r.json();
} catch {}

const report = {
  checked_at: new Date().toISOString(),
  live_url: liveUrl,
  running_processes: procs,
  git_heartbeat_pollution_count: heartbeatDirty.length,
  pricing_drift_files: driftHits.length,
  pricing_drift_sample: driftHits.slice(0, 6),
  canonical_stripe_pricing: {
    base: "$0 upfront (3% pre-auth CARC 15/197/198 + 1/3 other denials, up to $5,000 credit)",
    priority_onboarding: "$499 one-time",
    enterprise_monthly: "$299/mo",
  },
  crm_csv: { accounts: crmRows, verified_emails: crmEmails },
  live_worker: liveHealth ? {
    ok: liveHealth.ok,
    database: liveHealth.database,
    mcp_tools: liveHealth.mcp_tools,
    stripe_billing: liveHealth.stripe_billing,
    google_oauth: liveHealth.google_oauth,
    resend_outbound: liveHealth.resend_outbound,
    outbound_domain_verified: liveHealth.outbound_domain_verified,
  } : { ok: false, error: "unreachable" },
};

console.log(JSON.stringify(report, null, 2));

if (process.argv.includes("--strict")) {
  if (!liveHealth?.ok || heartbeatDirty.length > 0) process.exit(1);
}
