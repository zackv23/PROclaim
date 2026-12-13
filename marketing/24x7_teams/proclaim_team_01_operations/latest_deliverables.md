# PROclaim MCP — Team 01: Operations & SRE (`proclaim_team_01_operations`)

- **Status:** `WORKING_24X7` · **Lead Cycle:** `#7` · **Updated:** `2026-12-13T18:26:30+00:00`
- **Active Terminal Squad (3 Windows):** Ops Lead Agent, SRE Watchdog Agent, SLA Verifier Agent
- **Live Repo Signals:** `{"repo_exists": true, "category_slug": "01_operations", "worker_entry_present": true, "wrangler_config": true, "migrations_count": 8, "status_note": "Cloudflare Worker + D1 + 10-tool MCP ops surface verified"}`

## 10 Continuous 24/7 Tasks
- [x] **T01**: Verify Cloudflare Worker /api/health and D1 database (proclaim) latency & schema state
- [x] **T02**: Monitor POST /mcp Streamable HTTP JSON-RPC 2.0 availability across all 10 tools
- [x] **T03**: Verify POST /api/demo/precheck stateless sandbox response time and 4,000-char cap
- [x] **T04**: Audit runtime NCCI/MUE rule loader readiness and fallback behavior
- [x] **T05**: Track X12 835 ERA parser throughput and malformed-file error handling
- [x] **T06**: Check CMS-1500/837P and UB-04/837I scrubber execution latency under load
- [x] **T07**: Verify Cloudflare Worker bundle size, memory headroom, and Wrangler config alignment
- [x] **T08**: Monitor synthetic benchmark queue health (1,000 main + 1,000 held-out claims)
- [x] **T09**: Verify zero failed migrations in migrations/ and clean D1 query execution
- [x] **T10**: Emit hourly Operations & Protocol Uptime digest to marketing/24x7_teams/
