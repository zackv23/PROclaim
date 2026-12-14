// Post-deploy & synthetic uptime verifier for https://proclaim.zvalos.workers.dev (read-only / stateless).
const base = (process.env.LIVE_URL ?? "https://proclaim.zvalos.workers.dev").replace(/\/$/, "");
const probe = (path, opts = {}) => fetch(base + path, { ...opts, headers: { "x-proclaim-probe": "1", ...(opts.headers || {}) } });
const check = async (name, fn) => {
  try {
    const ok = await fn();
    console.log((ok ? "PASS " : "FAIL ") + name);
    if (!ok) process.exitCode = 1;
  } catch (e) {
    console.log("FAIL " + name + " -> " + e.message);
    process.exitCode = 1;
  }
};

await check("GET / (200 + brand + tagline + $5,000 + security headers)", async () => {
  const r = await fetch(base + "/");
  const t = await r.text();
  return r.status === 200 && /PROclaim MCP/.test(t) && /category/i.test(t) && /\$5,000/.test(t) &&
    r.headers.get("x-frame-options") === "DENY" && r.headers.get("x-content-type-options") === "nosniff";
});
await check("Canonical extensionless routes return 200 with zero 307 redirects", async () => {
  const paths = ["/protocol", "/login", "/signup", "/settings", "/billing"];
  const rs = await Promise.all(paths.map((u) => fetch(base + u, { redirect: "manual" })));
  return rs.every((r) => r.status === 200);
});
await check("GET /og-card.jpg (200 image)", async () => {
  const r = await fetch(base + "/og-card.jpg");
  return r.status === 200 && (r.headers.get("content-type") || "").startsWith("image/");
});
await check("GET /robots.txt + /sitemap.xml + /llms.txt + /llms-full.txt + /.well-known/mcp.json + /favicon.ico", async () => {
  const [rb, sm, lm, lmf, mc, fav] = await Promise.all([
    probe("/robots.txt"), probe("/sitemap.xml"),
    probe("/llms.txt"), probe("/llms-full.txt"), probe("/.well-known/mcp.json"), probe("/favicon.ico"),
  ]);
  const [mj, lmft] = await Promise.all([mc.json(), lmf.text()]);
  return rb.status === 200 && sm.status === 200 && lm.status === 200 && lmf.status === 200 && /CARC 197/.test(lmft) &&
    fav.status === 200 && mc.status === 200 && mc.headers.get("access-control-allow-origin") === "*" && mj.tools?.length === 10;
});
await check("GET /api/health (ok + DB + 10 tools + encryption + live Stripe + Google OAuth + Resend + headers)", async () => {
  const r = await fetch(base + "/api/health");
  const j = await r.json();
  return r.status === 200 && r.headers.get("x-frame-options") === "DENY" && r.headers.get("access-control-allow-origin") === "*" &&
    j.ok === true && j.database === "ok" && j.mcp_tools === 10 && j.credential_encryption === true &&
    j.stripe_billing === true && j.google_oauth === true && j.resend_outbound === true && typeof j.outbound_domain_verified === "boolean";
});
await check("GET /api/auth/google (302 to accounts.google.com with PKCE S256)", async () => {
  const r = await fetch(base + "/api/auth/google", { redirect: "manual" });
  const loc = r.headers.get("location") || "";
  const sc = r.headers.get("set-cookie") || "";
  return r.status === 302 && loc.startsWith("https://accounts.google.com/o/oauth2/v2/auth?") && loc.includes("code_challenge_method=S256") && sc.includes("oauth_state=");
});
await check("POST /api/demo/precheck (live E/M + add-on model)", async () => {
  const r = await fetch(base + "/api/demo/precheck", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      patient_type: "established", billed: ["99213"], minutes: 32,
      note: "Assessment: asthma exacerbation, moderate. DuoNeb nebulizer treatment given in clinic. Prednisone 40 mg daily x 5 days prescribed. Total time 32 minutes.",
    }),
  });
  const j = await r.json();
  return r.status === 200 && j.result?.supported_em === "99214" && j.result?.flags?.some((f) => f.code === "94640");
});
await check("GET /denials + /denials/carc-197 + /for/urgent-care + /tools/835-decoder + /growth + /campaigns + /clients + /billing", async () => {
  const urls = ["/denials", "/denials/carc-197", "/for/urgent-care", "/for/ai-ehr-builders", "/tools/835-decoder", "/tools/em-calculator", "/growth", "/campaigns", "/clients", "/billing"];
  const rs = await Promise.all(urls.map((u) => fetch(base + u, { redirect: "manual" })));
  return rs.every((r) => r.status === 200);
});
await check("POST /api/demo/parse835 (live 835 decoder + appeal preview)", async () => {
  const r = await fetch(base + "/api/demo/parse835", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ edi_text: "CLP*SYN-1*4*320.00*0.00*0.00*12*ICN1~CAS*CO*197*320.00~" }),
  });
  const j = await r.json();
  return r.status === 200 && j.denials?.length === 1 && j.total_denied_cents === 32000 && j.sample_appeals?.length === 1;
});
await check("POST /api/demo/scrub (live CMS-1500 scrubber)", async () => {
  const r = await fetch(base + "/api/demo/scrub", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      claim: {
        claim_id: "LIVE-CHECK", test_claim: true, form: "CMS-1500", submitted_date: "2026-11-15",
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
      },
    }),
  });
  const j = await r.json();
  return r.status === 200 && j.result?.flags?.length === 0;
});
await check("POST /api/demo/scrub rejects malformed claim with 400", async () => {
  const r = await fetch(base + "/api/demo/scrub", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ claim: { form: "CMS-1500" } }),
  });
  return r.status === 400;
});
