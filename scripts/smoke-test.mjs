// End-to-end smoke test against `wrangler dev` (default http://localhost:8787).
const base = process.env.BASE ?? "http://localhost:8787";
let cookie = "";
const call = async (path, { method = "GET", body, headers = {}, raw } = {}) => {
  const h = { cookie, ...headers };
  let b = raw;
  if (body !== undefined) { h["content-type"] = "application/json"; b = JSON.stringify(body); }
  const r = await fetch(base + path, { method, headers: h, body: b });
  const sc = r.headers.get("set-cookie"); if (sc) cookie = sc.split(";")[0];
  const t = await r.text(); let j; try { j = JSON.parse(t) } catch { j = t }
  return { status: r.status, j, headers: r.headers };
};
const ok = (n, c, d) => { console.log((c ? "PASS " : "FAIL ") + n + (c ? "" : "  -> " + JSON.stringify(d))); if (!c) process.exitCode = 1; };
const email = `t${Date.now()}@example.com`, pw = "correct-horse-battery";
const edi = "ISA*00*          *00*          *ZZ*PAYERID        *ZZ*PROVIDERID     *261112*0430*^*00501*000000001*0*P*:~CLP*CLM-1*4*450.00*0.00*0.00*12*ICN1~CAS*CO*50*450.00~CLP*CLM-2*1*200.00*150.00*0.00*12*ICN2~CAS*CO*45*50.00~CLP*CLM-3*4*320.00*0.00*0.00*12*ICN3~CAS*CO*197*320.00~SE*8*0001~";

// Public marketing, SEO, AEO, agent discovery & live demo endpoints
let r = await call("/"); ok("hero page", r.status === 200 && /\$5,000/.test(r.j) && /PROclaim MCP/.test(r.j));
r = await call("/api/health");
ok("health endpoint + security headers + CORS", r.status === 200 && r.j.ok === true && r.j.mcp_tools === 10 && r.headers.get("x-frame-options") === "DENY" && r.headers.get("x-content-type-options") === "nosniff" && r.headers.get("access-control-allow-origin") === "*", r.j);
r = await call("/api/auth/providers"); ok("auth providers endpoint", r.status === 200 && r.j.password === true && typeof r.j.google === "boolean", r.j);
r = await call("/login.html"); ok("login page has Google button", r.status === 200 && /Continue with Google/.test(r.j));
r = await call("/signup.html"); ok("signup page has Google button", r.status === 200 && /Continue with Google/.test(r.j));
r = await call("/settings.html"); ok("settings page served", r.status === 200 && /Settings — PROclaim MCP/.test(r.j));
r = await call("/app.js"); ok("profile menu dropdown has Settings link", r.status === 200 && /profile-dropdown/.test(r.j) && /\/settings"/.test(r.j));
r = await call("/robots.txt"); ok("robots.txt", r.status === 200 && /Sitemap:/.test(r.j));
r = await call("/sitemap.xml"); ok("sitemap.xml has 20+ SEO URLs", r.status === 200 && (r.j.match(/<url>/g) || []).length >= 20);
r = await call("/denials"); ok("CARC denials hub", r.status === 200 && /CARC 197/.test(r.j));
r = await call("/denials/carc-197"); ok("CARC 197 SEO playbook", r.status === 200 && /Precertification/.test(r.j));
r = await call("/for/urgent-care"); ok("Urgent care vertical page", r.status === 200 && /Urgent Care/.test(r.j));
r = await call("/for/ai-ehr-builders"); ok("AI/EHR vertical page", r.status === 200 && /Medical Context Model/.test(r.j));
r = await call("/tools/835-decoder"); ok("Free 835 decoder page", r.status === 200 && /X12 835/.test(r.j));
r = await call("/tools/em-calculator"); ok("Free E/M auditor page", r.status === 200 && /AMA 2021/.test(r.j));
r = await call("/growth.html"); ok("Growth command center page", r.status === 200 && /Growth &amp; Referrals/.test(r.j));
r = await call("/campaigns.html"); ok("Nationwide 7-touch campaigns page", r.status === 200 && /7-Touch Email Campaign/.test(r.j));
r = await call("/clients.html"); ok("Ideal Client DB & Sales Engine page", r.status === 200 && /Ideal Client DB/.test(r.j));
r = await call("/billing.html"); ok("Stripe Billing & Invoices page", r.status === 200 && /Billing, Credits &amp; Invoices/.test(r.j));
r = await fetch(base + "/api/track/open/test-smoke.gif"); ok("open pixel GIF served", r.status === 200 && r.headers.get("content-type") === "image/gif");
r = await fetch(base + "/api/track/click/test-smoke?u=" + encodeURIComponent(base + "/#roi"), { redirect: "manual" }); ok("click tracker redirects safely", r.status === 302 && (r.headers.get("location") || "").endsWith("/#roi"));
r = await call("/api/demo/parse835", { method: "POST", body: { edi_text: edi } });
ok("demo parse835 decodes 2 denials + appeal", r.status === 200 && r.j.denials?.length === 2 && r.j.total_denied_cents === 77000 && r.j.sample_appeals?.length === 2, r.j);
r = await call("/llms.txt"); ok("llms.txt", r.status === 200 && /PROclaim MCP/.test(r.j));
r = await call("/.well-known/mcp.json"); ok(".well-known/mcp.json + CORS", r.status === 200 && r.j.tools?.length === 10 && r.headers.get("access-control-allow-origin") === "*", r.j);
r = await fetch(base + "/og-card.jpg"); ok("og-card.jpg served", r.status === 200 && Number(r.headers.get("content-length") || 1) > 0);
r = await call("/api/metrics/public"); ok("public metrics", r.status === 200 && r.j.synthetic_benchmark?.exact_match_pct === 100, r.j);
r = await call("/api/events", { method: "POST", body: { event: "page_view", page: "/", utm_source: "smoke" } }); ok("funnel event logged", r.status === 200 && r.j.ok);
r = await call("/api/leads", { method: "POST", body: { email, practice_name: "Smoke Urgent Care", doctor_count: 4, utm_source: "smoke" } }); ok("lead captured + $5k tier", r.status === 200 && r.j.bonus_cents === 500000 && r.j.est_recoverable_cents > 0, r.j);
r = await call("/api/demo/precheck", { method: "POST", body: { patient_type: "established", billed: ["99213"], minutes: 32, note: "Assessment: asthma exacerbation, moderate. DuoNeb nebulizer treatment given in clinic. Prednisone 40 mg daily x 5 days prescribed. Total time 32 minutes." } });
ok("demo precheck flags under-code + nebulizer", r.status === 200 && r.j.result?.supported_em === "99214" && r.j.result?.flags?.length >= 2, r.j);

const cleanClaim = {
  claim_id: "SYN-SMOKE-CLEAN", test_claim: true, form: "CMS-1500", submitted_date: "2026-11-15",
  payer: { type: "medicare", payer_id: "TSTMCR01", name: "Medicare Part B (TEST)" },
  subscriber: { member_id: "TEST-MCR-55109", first: "Morgan", last: "Clean" },
  patient: { dob: "1955-06-18", first: "Morgan", last: "Clean", sex: "F", address: { line1: "12 Pine Rd", city: "Chicago", state: "IL", zip: "60611" } },
  billing_provider: { npi: "9000000007", name: "Clean Clinic Test", taxonomy: "261QU0200X", address: { line1: "400 Lake St", city: "Chicago", state: "IL", zip: "606114321" } },
  rendering_provider: { npi: "9000000007", first: "Sam", last: "Doctor", taxonomy: "207Q00000X" },
  claim_info: { place_of_service: "11", diagnoses: ["J020"], total_charge: 145 },
  lines: [
    { line: 1, dos_from: "2026-11-10", place_of_service: "11", cpt: "99213", modifiers: [], units: 1, dx_pointers: ["A"], charge: 120 },
    { line: 2, dos_from: "2026-11-10", place_of_service: "11", cpt: "87880", modifiers: ["QW"], units: 1, dx_pointers: ["A"], charge: 25 },
  ],
};
r = await call("/api/demo/scrub", { method: "POST", body: { claim: cleanClaim } });
ok("demo scrub clean claim passes 0 flags", r.status === 200 && r.j.result?.flags?.length === 0, r.j);
const badClaim = { ...cleanClaim, claim_id: "SYN-SMOKE-BAD", lines: [cleanClaim.lines[0], { ...cleanClaim.lines[1], modifiers: [] }] };
r = await call("/api/demo/scrub", { method: "POST", body: { claim: badClaim } });
ok("demo scrub catches missing QW", r.status === 200 && r.j.result?.flags?.some((f) => f.rule === "missing_qw"), r.j);
r = await call("/api/demo/scrub", { method: "POST", body: { claim: { form: "CMS-1500" } } });
ok("demo scrub rejects malformed claim with 400", r.status === 400 && /required|invalid/i.test(r.j.error || ""), r.j);

// Authenticated practice workflow + HIPAA gate + MCP (10 tools)
r = await call("/api/summary"); ok("auth required", r.status === 401);
r = await call("/api/auth/signup", { method: "POST", body: { email, password: "short", name: "A", practice_name: "P", doctor_count: 3 } }); ok("weak password rejected", r.status === 400);
r = await call("/api/auth/signup", { method: "POST", body: { email, password: pw, name: "Dr Test", practice_name: "Test Clinic", doctor_count: 3 } }); ok("signup", r.status === 200, r);
r = await call("/api/me"); ok("bonus 3+ docs = $5,000", r.j.practice?.bonus_cents === 500000 && !r.j.hipaa_signed, r.j);
r = await call("/api/settings"); ok("get settings", r.status === 200 && r.j.practice?.doctor_count === 3, r.j);
r = await call("/api/settings", { method: "PATCH", body: { name: "Dr Updated", practice_name: "Updated Clinic", doctor_count: 5, npi: "1234567890", specialty: "Urgent Care", notify_denials: true, notify_weekly: false } });
ok("patch settings", r.status === 200 && r.j.ok && r.j.bonus_cents === 500000, r.j);
r = await call("/api/settings"); ok("settings persisted", r.j.user?.name === "Dr Updated" && r.j.practice?.npi === "1234567890" && r.j.practice?.notify_weekly === false, r.j);
r = await call("/api/billing/status"); ok("billing status endpoint", r.status === 200 && r.j.billing_plan === "success_fee" && r.j.plans?.enterprise_monthly?.amount_cents === 29900, r.j);
r = await call("/api/growth/summary"); ok("growth summary + referral link", r.status === 200 && r.j.referral?.code && r.j.seo_pages?.carc_guides === 12, r.j);
r = await call("/api/campaigns/sequence"); ok("7-touch nationwide sequence + 51 states", r.status === 200 && r.j.touches?.length === 7 && r.j.states?.length === 51, r.j);
r = await call("/api/campaigns", { method: "POST", body: { name: "US 50-State Smoke", segment: "Urgent Care", states: "ALL", daily_cap: 50 } });
ok("create nationwide campaign", r.status === 200 && !!r.j.id, r.j);
const campId = r.j.id;
const ts = Date.now();
r = await call(`/api/campaigns/${campId}/prospects`, { method: "POST", body: { csv: `email,first_name,practice_name,state,specialty,doctor_count\nlead1-${ts}@example.com,Sarah,Austin Urgent Care,TX,Urgent Care,5\nlead2-${ts}@example.com,David,Chicago Clinic,IL,Primary Care,2` } });
ok("bulk CSV import 2 prospects", r.status === 200 && r.j.imported === 2, r.j);
r = await call(`/api/campaigns/${campId}/send-now`, { method: "POST", body: { dry_run: true } });
ok("dry-run previews Touch 1 for 2 prospects", r.status === 200 && r.j.dry_run === 2 && r.j.previews?.[0]?.step === 1, r.j);
r = await call(`/api/campaigns/${campId}`);
const unsubTok = r.j.prospects?.[0]?.unsub_token;
r = await call(`/unsubscribe/${unsubTok}`); ok("CAN-SPAM 1-click unsubscribe", r.status === 200 && /unsubscribed/i.test(r.j));
r = await call(`/api/campaigns/${campId}/send-now`, { method: "POST", body: { dry_run: true } });
ok("unsubscribed prospect suppressed automatically", r.status === 200 && r.j.dry_run === 1, r.j);
r = await call(`/api/campaigns/${campId}/send-now`, { method: "POST", body: { dry_run: false } });
ok("live send blocked with 412 when OUTBOUND_FROM unverified", r.status === 412 && /OUTBOUND_FROM/i.test(r.j.error || ""), r.j);
r = await call("/api/campaigns/webhook", { method: "POST", body: { type: "email.bounced", data: { to: [`lead2-${ts}@example.com`] } } });
ok("Resend bounce webhook accepted", r.status === 200 && r.j.received === true, r.j);
r = await call(`/api/campaigns/${campId}/send-now`, { method: "POST", body: { dry_run: true } });
ok("bounced prospect suppressed automatically on next run", r.status === 200 && r.j.dry_run === 0, r.j);
r = await call("/api/icp/summary"); ok("ICP summary endpoint includes synced CRM emails (>=24)", r.status === 200 && r.j.totals && Number(r.j.totals.has_email) >= 24 && Array.isArray(r.j.by_tier), r.j);
r = await call("/api/icp/clients?limit=5"); ok("ICP clients listing", r.status === 200 && Array.isArray(r.j.clients), r.j);
if (r.j.clients?.[0]) {
  const testNpi = r.j.clients[0].npi;
  const origEmail = r.j.clients[0].best_email || "";
  const origStage = r.j.clients[0].outreach_stage || "new";
  const u1 = await call(`/api/icp/clients/${testNpi}`, { method: "PATCH", body: { best_email: `icp-smoke-${Date.now()}@example.com` } });
  ok("ICP gap-fill marks complete + email_7touch", u1.status === 200 && u1.j.client?.preferred_channel === "email_7touch", u1.j);
  const en = await call("/api/icp/enroll", { method: "POST", body: { campaign_id: campId, limit: 5 } });
  ok("ICP auto-enroll pushes ready client to 7-touch campaign", en.status === 200 && en.j.enrolled >= 1, en.j);
  await call(`/api/icp/clients/${testNpi}`, { method: "PATCH", body: { best_email: origEmail, outreach_stage: origStage } });
}
const csvRes = await fetch(base + "/api/icp/export.csv", { headers: { cookie } });
ok("ICP CSV export", csvRes.status === 200 && (await csvRes.text()).startsWith("npi,"));
r = await call(`/api/campaigns/${campId}`, { method: "DELETE" }); ok("delete campaign", r.status === 200 && r.j.ok);
const fd = new FormData(); fd.append("file", new Blob([edi]), "era.edi");
r = await fetch(base + "/api/uploads", { method: "POST", headers: { cookie }, body: fd }); ok("upload blocked before HIPAA", r.status === 409);
r = await call("/api/hipaa", { method: "POST", body: { signer_name: "Dr Test", signer_title: "Owner", signature: "Dr Test", agree: true, entity_name: "Test Clinic" } }); ok("sign HIPAA", r.status === 200, r);
const fd2 = new FormData(); fd2.append("file", new Blob([edi]), "era.edi");
r = await (await fetch(base + "/api/uploads", { method: "POST", headers: { cookie }, body: fd2 })).json(); ok("835 upload: 2 denials (CARC 45 excluded), $770", r.claims_imported === 2 && r.denied_cents === 77000, r);
r = await call("/api/claims"); ok("claims listed", r.j.claims?.length === 2, r.j);
const id = r.j.claims[0].id;
r = await call("/api/claims/" + id, { method: "PATCH", body: { status: "appealed" } }); ok("update status", r.status === 200);
r = await call(`/api/claims/${id}/appeal`); ok("appeal draft", /CLAIM RECONSIDERATION/.test(r.j.letter ?? ""));
r = await call("/api/claimcheck", { method: "POST", body: { claims: [cleanClaim, badClaim] } });
ok("authenticated /api/claimcheck batch", r.status === 200 && r.j.claims === 2 && r.j.claims_flagged === 1, r.j);
r = await call("/api/summary"); ok("summary + steps", r.j.total_denied_cents === 77000 && r.j.steps.find((s) => s.key === "upload").done, r.j);
ok("billing: 3% preauth(320) + 1/3 other(450) = $160.60, fully covered by credit", r.j.billing.fee_cents === Math.round(32000*0.03+45000/3) && r.j.billing.amount_due_cents === 0, r.j.billing);
r = await call("/api/connections", { method: "POST", body: { system_name: "Epic", category: "EHR" } }); ok("quick-connect link", r.status === 200 && r.j.connect_url && r.j.ingest_key, r);
const link = r.j.connect_url.replace(/^https?:\/\/[^/]+/, ""), key = r.j.ingest_key;
const saved = cookie; cookie = "";
r = await call("/api" + link); ok("public connect info", r.j.system_name === "Epic", r);
r = await call("/api" + link, { method: "POST", body: { method: "SFTP / file drop", host: "sftp.x", username: "u", password: "p" } }); ok("vendor submits creds (encrypted)", r.status === 200, r);
r = await call("/api/ingest", { method: "POST", headers: { "x-ingest-key": key }, body: { claims: [{ claim_id: "CLM-9", carc: "16", denied: 99.5 }] } }); ok("ingest by key", r.j.claims_imported === 1, r);
r = await call("/api/ingest", { method: "POST", headers: { "x-ingest-key": "bad" }, body: {} }); ok("bad ingest key rejected", r.status === 401);
cookie = saved;
r = await call("/api/tokens", { method: "POST", body: { name: "Claude" } }); ok("mcp token", r.j.token?.startsWith("dop_"), r);
const tok = r.j.token, mcp = (m) => call("/mcp", { method: "POST", headers: { authorization: "Bearer " + tok }, body: m });
cookie = "";
r = await call("/mcp", { method: "POST", body: { jsonrpc: "2.0", id: 1, method: "tools/list" } }); ok("mcp unauthorized", r.status === 401);
r = await mcp({ jsonrpc: "2.0", id: 1, method: "initialize", params: {} }); ok("mcp initialize", r.j.result?.serverInfo?.name === "proclaim", r);
r = await mcp({ jsonrpc: "2.0", id: 2, method: "tools/list" }); ok("mcp tools/list = 10", r.j.result?.tools?.length === 10, r);
r = await mcp({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "list_claims", arguments: {} } }); ok("mcp list_claims = 3", JSON.parse(r.j.result.content[0].text).length === 3, r);
r = await mcp({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "precheck_visit", arguments: { visit_id: "V1", patient_type: "established", billed: ["99214"], note: "Viral URI. No fever. Supportive care." } } });
ok("mcp precheck_visit flags over_coded", JSON.parse(r.j.result.content[0].text).flags?.some((f) => f.type === "over_coded"), r);
r = await mcp({ jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "scrub_claim", arguments: { claim: badClaim } } });
ok("mcp scrub_claim flags missing_qw", JSON.parse(r.j.result.content[0].text).flags?.some((f) => f.rule === "missing_qw"), r);
const bigBatch = Array.from({ length: 21 }, (_, i) => ({ jsonrpc: "2.0", id: i + 1, method: "tools/list" }));
r = await mcp(bigBatch);
ok("mcp batch >20 capped cleanly (-32600)", (r.status === 200 || r.status === 400) && (r.j[0]?.error?.code === -32600 || r.j.error?.code === -32600), r.j);
cookie = saved;
const oldCookie = saved;
const newPw = "rotated-horse-battery-2";
r = await call("/api/settings/password", { method: "POST", body: { current_password: pw, new_password: newPw } });
ok("password update rotates session cookie", r.status === 200 && cookie !== oldCookie, r.j);
const staleCheck = await fetch(base + "/api/me", { headers: { cookie: oldCookie } });
ok("old session invalidated after password change", staleCheck.status === 401);
r = await call("/api/me"); ok("new session valid after password change", r.status === 200 && r.j.user?.email === email);
r = await call("/api/auth/logout", { method: "POST" }); ok("logout", r.status === 200);
r = await call("/api/me"); ok("session gone after logout", r.status === 401);
r = await call("/api/auth/login", { method: "POST", body: { email, password: "wrong-password-xx" } }); ok("bad login rejected", r.status === 401);
r = await call("/api/auth/login", { method: "POST", body: { email, password: newPw } }); ok("login with rotated password", r.status === 200);
r = await call("/api/account", { method: "DELETE", body: { password: "nope", confirm: "DELETE" } }); ok("delete needs correct password", r.status === 403);
r = await call("/api/account", { method: "DELETE", body: { password: newPw, confirm: "DELETE" } }); ok("delete account", r.status === 200, r);
r = await call("/api/auth/login", { method: "POST", body: { email, password: newPw } }); ok("login fails after delete", r.status === 401);
r = await call("/mcp", { method: "POST", headers: { authorization: "Bearer " + tok }, body: { jsonrpc: "2.0", id: 1, method: "tools/list" } }); ok("mcp token dead after delete", r.status === 401);
