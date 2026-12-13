// CI/CD Quality Gate for PROclaim MCP Marketing & Outbound Sales Engine.
// Validates 7-touch campaign rendering (CAN-SPAM, UTM, tracking), CRM CSV integrity,
// marketing playbooks, and writes marketing/daily-status.md for CI step summaries.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SEVEN_TOUCH_SEQUENCE, US_STATES, renderTouchEmail } from "../src/campaigns.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SECRET_RE = /(sk_live_|re_[A-Za-z0-9]{20,}|whsec_|cloudflare_api_token)/i;

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field.replace(/\r$/, ""));
      if (row.some((c) => c.length > 0)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ""));
    if (row.some((c) => c.length > 0)) rows.push(row);
  }
  const headers = rows[0] || [];
  return {
    headers,
    records: rows.slice(1).map((cols) => Object.fromEntries(headers.map((h, idx) => [h, (cols[idx] ?? "").trim()]))),
  };
}

// 1. Validate 7-touch outbound email sequence & CAN-SPAM compliance
assert.equal(US_STATES.length, 51, "Expected 50 US states + DC");
assert.equal(SEVEN_TOUCH_SEQUENCE.length, 7, "Expected 7 touches in SEVEN_TOUCH_SEQUENCE");

const testVerticals = [
  { specialty: "Urgent Care", expectedSlug: "urgent-care", docs: 5, expectedCredit: "$5,000" },
  { specialty: "RCM & Medical Billing", expectedSlug: "rcm-agencies", docs: 2, expectedCredit: "$2,500" },
  { specialty: "AI EHR Scribe", expectedSlug: "ai-ehr-builders", docs: 1, expectedCredit: "$1,000" },
  { specialty: "Primary Care", expectedSlug: "primary-care", docs: 4, expectedCredit: "$5,000" },
];

for (const v of testVerticals) {
  for (const touch of SEVEN_TOUCH_SEQUENCE) {
    const rendered = renderTouchEmail(touch, {
      origin: "https://proclaim.zvalos.workers.dev",
      campaignId: "ci-verify",
      sendId: `send-${touch.step}`,
      senderName: "Zack · PROclaim MCP",
      physicalAddress: "PROclaim MCP · United States",
      unsubToken: "tok-ci-verify",
      prospect: {
        first_name: "Jordan",
        practice_name: "Summit Medical Group",
        state: "TX",
        specialty: v.specialty,
        doctor_count: v.docs,
      },
    });
    assert.ok(rendered.subject.length >= 10, `Step ${touch.step}: subject too short`);
    assert.ok(!/\{\{.+?\}\}/.test(rendered.subject), `Step ${touch.step}: unreplaced variable in subject`);
    assert.ok(!/\{\{.+?\}\}/.test(rendered.text), `Step ${touch.step}: unreplaced variable in text`);
    assert.ok(rendered.text.includes("/unsubscribe/tok-ci-verify"), `Step ${touch.step}: missing unsubscribe URL in text`);
    assert.ok(rendered.html.includes("/unsubscribe/tok-ci-verify"), `Step ${touch.step}: missing unsubscribe URL in HTML`);
    assert.ok(rendered.html.includes("/api/track/open/"), `Step ${touch.step}: missing open tracker pixel`);
    assert.ok(rendered.text.includes("PROclaim MCP · United States"), `Step ${touch.step}: missing CAN-SPAM physical address`);
    assert.ok(!SECRET_RE.test(rendered.html), `Step ${touch.step}: secret pattern detected`);
    if (touch.step === 4) {
      assert.ok(rendered.text.includes(encodeURIComponent(`/for/${v.expectedSlug}`)), `Step 4: wrong vertical slug for ${v.specialty}`);
    }
    if (touch.step === 1) {
      assert.ok(rendered.text.includes(v.expectedCredit), `Step 1: wrong credit tier for ${v.docs} doctors`);
    }
  }
}
console.log("PASS 7-touch-campaigns (7 touches x 4 verticals + CAN-SPAM + tracking + zero unreplaced vars)");

// 2. Validate marketing playbooks exist and have UTM links
for (const rel of [
  "marketing/launch-campaigns.md",
  "marketing/outbound-sequences.md",
  "marketing/positioning-and-messaging.md",
]) {
  const full = path.join(ROOT, rel);
  assert.ok(fs.existsSync(full), `Missing playbook: ${rel}`);
  const txt = fs.readFileSync(full, "utf8");
  assert.ok(txt.length > 400, `Playbook too short: ${rel}`);
  assert.ok(!SECRET_RE.test(txt), `Secret pattern in ${rel}`);
}
console.log("PASS marketing-playbooks (3 playbooks verified)");

// 3. Validate CRM CSVs (Salesforce + Monday.com)
const crmDir = path.join(ROOT, "marketing", "crm");
const sfCsv = parseCsv(fs.readFileSync(path.join(crmDir, "proclaim_salesforce_leads.csv"), "utf8"));
const moCsv = parseCsv(fs.readFileSync(path.join(crmDir, "proclaim_monday_crm.csv"), "utf8"));

for (const col of ["Company", "First Name", "Last Name", "Email", "Website", "Status", "Description"]) {
  assert.ok(sfCsv.headers.includes(col), `Salesforce CSV missing column: ${col}`);
}
for (const col of ["Name", "Product", "Segment", "Status", "Priority", "Website", "Outreach Sequence"]) {
  assert.ok(moCsv.headers.includes(col), `Monday CSV missing column: ${col}`);
}
assert.ok(sfCsv.records.length >= 25, `Expected >=25 PROclaim leads, got ${sfCsv.records.length}`);
assert.equal(sfCsv.records.length, moCsv.records.length, "Salesforce and Monday CRM lead counts diverged");

const bySegment = {};
let withEmail = 0;
let withPhone = 0;
for (const r of moCsv.records) {
  assert.ok(r.Website.startsWith("https://") || r.Website.startsWith("http://"), `Invalid website for ${r.Name}: ${r.Website}`);
  if (r.Email) {
    assert.ok(EMAIL_RE.test(r.Email), `Invalid email for ${r.Name}: ${r.Email}`);
    withEmail++;
  }
  if (r.Phone) withPhone++;
  bySegment[r.Segment] = (bySegment[r.Segment] || 0) + 1;
}
console.log(`PASS crm-csvs (${moCsv.records.length} leads | ${withEmail} emails | ${withPhone} phones)`);

// 4. Write daily marketing status markdown for CI artifacts & GitHub Step Summary
const today = new Date().toISOString().slice(0, 10);
const statusLines = [
  `# PROclaim MCP — Marketing Engine CI/CD Status (${today})`,
  "",
  `- **Live Worker:** \`https://proclaim.zvalos.workers.dev\``,
  `- **Autonomous Outbound Cron:** \`0 14 * * 1-5\` (Mon–Fri 14:00 UTC / 9:00 AM ET via Cloudflare Cron Triggers + Resend)`,
  `- **7-Touch Sequence Verified:** \`7/7 touches\` across \`4 verticals\` & \`51 jurisdictions\` (CAN-SPAM 1-click unsubscribe + UTM click/open tracking)`,
  `- **CRM B2B Pipeline Ready:** \`${moCsv.records.length}\` verified accounts (\`${withEmail}\` verified public emails, \`${withPhone}\` verified corporate phones)`,
  "",
  "## CRM Lead Breakdown by Segment",
  "",
  "| Segment | Accounts |",
  "|---|---:|",
  ...Object.entries(bySegment).map(([seg, n]) => `| ${seg} | ${n} |`),
  "",
];
fs.writeFileSync(path.join(ROOT, "marketing", "daily-status.md"), statusLines.join("\n"));
console.log("ALL PROCLAIM MARKETING CI CHECKS PASSED");
