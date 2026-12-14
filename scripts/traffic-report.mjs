// Live web traffic report: combines Cloudflare Edge Workers Analytics (GraphQL) + Remote D1 funnel_events.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const accountId = "942e50de2b259c5d0290bb04b5821ebe";
const scriptName = "proclaim";

// 1. Cloudflare Edge Workers Analytics (last 7d & last 24h)
let edge7d = null, edge24h = null;
try {
  const cfgPath = join(process.env.HOME || "", "Library/Preferences/.wrangler/config/default.toml");
  const txt = existsSync(cfgPath) ? readFileSync(cfgPath, "utf8") : "";
  const tok = (txt.match(/oauth_token\s*=\s*"([^"]+)"/) || [])[1];
  if (tok) {
    const queryWindow = async (ms) => {
      const since = new Date(Date.now() - ms).toISOString();
      const until = new Date().toISOString();
      const q = `query{viewer{accounts(filter:{accountTag:"${accountId}"}){workersInvocationsAdaptive(limit:10,filter:{scriptName:"${scriptName}",datetime_geq:"${since}",datetime_leq:"${until}"}){sum{requests subrequests errors}}}}}`;
      const r = await fetch("https://api.cloudflare.com/client/v4/graphql", {
        method: "POST",
        headers: { authorization: "Bearer " + tok, "content-type": "application/json" },
        body: JSON.stringify({ query: q }),
      });
      const j = await r.json();
      const rows = j?.data?.viewer?.accounts?.[0]?.workersInvocationsAdaptive || [];
      return rows.reduce((a, x) => ({
        requests: a.requests + (x.sum?.requests || 0),
        subrequests: a.subrequests + (x.sum?.subrequests || 0),
        errors: a.errors + (x.sum?.errors || 0),
      }), { requests: 0, subrequests: 0, errors: 0 });
    };
    [edge7d, edge24h] = await Promise.all([queryWindow(7 * 86400e3), queryWindow(86400e3)]);
  }
} catch {}

// 2. Remote D1 Traffic & Conversion Telemetry
let d1 = {};
try {
  const sql = [
    "SELECT COUNT(*) AS total_events, SUM(CASE WHEN event='page_view' THEN 1 ELSE 0 END) AS page_views, SUM(CASE WHEN event='page_view' AND COALESCE(is_bot,0)=0 THEN 1 ELSE 0 END) AS human_page_views, SUM(CASE WHEN event='ai_discovery' THEN 1 ELSE 0 END) AS ai_discovery_hits, SUM(CASE WHEN event='bot_crawl' OR COALESCE(is_bot,0)=1 THEN 1 ELSE 0 END) AS bot_events, COUNT(DISTINCT CASE WHEN COALESCE(is_bot,0)=0 THEN visitor_hash END) AS unique_humans, MIN(created_at) AS first_at, MAX(created_at) AS last_at FROM funnel_events;",
    "SELECT page, COUNT(*) AS views FROM funnel_events WHERE event='page_view' GROUP BY page ORDER BY views DESC LIMIT 10;",
    "SELECT COALESCE(NULLIF(referrer,''), 'direct') AS ref, COUNT(*) AS cnt FROM funnel_events WHERE event='page_view' GROUP BY ref ORDER BY cnt DESC LIMIT 8;",
    "SELECT event, COUNT(*) AS cnt FROM funnel_events GROUP BY event ORDER BY cnt DESC;",
    "SELECT COALESCE(NULLIF(ua_family,''), 'legacy') AS ua, COUNT(*) AS cnt FROM funnel_events GROUP BY ua ORDER BY cnt DESC LIMIT 8;",
    "SELECT COUNT(*) AS leads FROM leads;",
    "SELECT COUNT(*) AS users FROM users;",
    "SELECT COUNT(*) AS icp_clients, SUM(CASE WHEN best_email!='' THEN 1 ELSE 0 END) AS icp_emails FROM icp_clients;",
  ].join(" ");
  const out = execSync(`npx wrangler d1 execute proclaim --remote --json --command "${sql}"`, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  const parsed = JSON.parse(out);
  d1 = {
    summary: parsed[0]?.results?.[0] || {},
    top_pages: parsed[1]?.results || [],
    top_referrers: parsed[2]?.results || [],
    events_by_type: parsed[3]?.results || [],
    by_ua_family: parsed[4]?.results || [],
    leads: parsed[5]?.results?.[0]?.leads ?? 0,
    users: parsed[6]?.results?.[0]?.users ?? 0,
    icp: parsed[7]?.results?.[0] || {},
  };
} catch (e) {
  d1 = { error: e.message };
}

console.log(JSON.stringify({
  checked_at: new Date().toISOString(),
  edge_24h: edge24h,
  edge_7d: edge7d,
  d1,
}, null, 2));
