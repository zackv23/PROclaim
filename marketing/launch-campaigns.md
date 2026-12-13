# PROclaim MCP — Ready-to-Publish Launch Campaigns

All links include UTM parameters tracked automatically in PROclaim's first-party D1 `funnel_events` and `leads` tables.

---

## 1. X / Twitter Launch Thread (6 Posts)

**Post 1 (Hook):**
Payers use automated AI to deny medical claims in milliseconds.
Clinics still fight back with humans clicking through 1990s billing queues.

Today we're launching **PROclaim MCP** — the Medical Context Protocol & Model.

We're not a feature. We're a category.

Try the live model (no signup): https://proclaim.zvalos.workers.dev/?utm_source=x&utm_campaign=launch#live-model

**Post 2 (The Problem):**
Every practice leaks money in TWO places:
1. Payer denials (8–15% of claims, chased 45 days too late)
2. Front-end leakage (under-coded E/M visits + documented procedures never billed — invisible on 835s)

Legacy RCM tools only touch #1.

**Post 3 (Protocol + Model):**
PROclaim MCP isn't software a human logs into — it's infrastructure that AI talks to.

Connect Claude, your EHR copilot, or any RCM agent over Streamable HTTP MCP (`POST /mcp`) to 10 native tools:
• `precheck_visit` (AMA 2021 E/M, add-ons, Modifier 25)
• `scrub_claim` (CMS-1500 & UB-04)
• `parse_835` + `draft_appeal`

**Post 4 (Zero Hallucinations):**
LLMs shouldn't guess CPT codes.

PROclaim's Medical Context Model is 100% deterministic and quotes the exact sentence in the visit note backing every flag.
• 100% exact match / precision / recall across 2,000 synthetic claims (1,000 main + 1,000 held-out).
• Catches BOTH under-coding AND over-coding.

**Post 5 (Connect in 5 Minutes):**
```bash
claude mcp add --transport http proclaim \
  https://proclaim.zvalos.workers.dev/mcp \
  --header "Authorization: Bearer <token>"
```
Plus EZ Quick Connect 7-day encrypted vendor links and `POST /api/ingest` for automated X12 835 push feeds.

**Post 6 (Offer / CTA):**
Zero upfront cost. 3% on denied pre-auths (CARC 15/197/198) + ⅓ on other denials.
Sign up before Dec 31, 2026 for up to **$5,000** in matched protocol credit.

Calculate your practice's leakage here: https://proclaim.zvalos.workers.dev/?utm_source=x&utm_campaign=launch#roi

---

## 2. LinkedIn Founder Launch Post

**Headline:** Billing tools are features. Protocols and models are categories.

We just launched **PROclaim MCP — Medical Context Protocol & Model**.

For 20 years, healthcare revenue cycle software has been built the exact same way: bolt another dashboard onto an EHR and hire more humans to click through denial queues 45 days after a visit.

Meanwhile, payers deployed automated engines that reject claims in milliseconds — and practices quietly lose tens of thousands per provider to documented care that never even made it onto the CMS-1500.

We built PROclaim MCP from a different premise:
**We're not software a human logs into. We're infrastructure that AI talks to.**

- **The Protocol:** A remote Streamable HTTP MCP server (`POST /mcp`) with 10 structured tools that Claude, EHR copilots, and RCM agents call directly.
- **The Model:** A deterministic, evidence-quoting clinical-billing engine covering AMA 2021 E/M (MDM + time), missed in-office add-ons, Modifier 25, 29 CMS-1500/UB-04 scrubber rules, X12 835 CARC triage, and reconsideration appeal drafting.
- **The Proof:** 100% exact match, precision, and recall across 2,000 synthetic claims (CMS-1500 & UB-04) — and you can test both halves of the live model right now on our homepage with zero signup.

Through December 31, 2026, practices receive up to **$5,000** in dollar-for-dollar matched protocol credit with $0 upfront.

Run the live model or estimate your practice's recoverable revenue:
https://proclaim.zvalos.workers.dev/?utm_source=linkedin&utm_campaign=founder_launch

---

## 3. Hacker News (`Show HN`)

**Title:** `Show HN: PROclaim MCP – Medical Context Protocol & Model for AI claim verification`

**Body:**
Hi HN — I built PROclaim MCP, a Cloudflare Worker + D1 remote MCP server (`POST /mcp`) paired with a deterministic medical claim verification & denial-recovery model.

Instead of asking an LLM to hallucinate CPT codes or payer edits, any MCP client (Claude, Claude Code, or an EHR/RCM agent) calls deterministic tools over Streamable HTTP JSON-RPC 2.0:
- `precheck_visit`: AMA 2021 E/M (2-of-3 MDM or total time), negation-aware, flagging under-coding, over-coding, missed in-office add-ons, and Modifier 25 — quoting the exact chart sentences behind every flag.
- `scrub_claim`: 29 CMS-1500/837P and UB-04/837I checks (Luhn NPI, ICD-10 7th character, diagnosis pointers, CLIA QW, timely filing, medical necessity, runtime CMS NCCI/MUE loaders).
- `parse_835` / `draft_appeal` / workflow tools: X12 835 remittance parsing, CARC triage, and appeal letter drafts.

To benchmark it without touching real PHI, we built a 2,000-claim synthetic suite (1,000 main + 1,000 held-out, fake SSN 666 / 9-prefix NPIs / `ISA15=T`) and cross-checked against `pyx12` and a local OpenEMR 7.0.3 instance. Both halves of the live model are testable statelessly right on the homepage:
https://proclaim.zvalos.workers.dev/?utm_source=hn&utm_campaign=show_hn#live-model

Protocol spec & discovery manifests: `/protocol.html`, `/.well-known/mcp.json`, `/llms.txt`. Would love technical feedback from anyone building healthcare agents or fighting X12 837/835 pipelines.

---

## 4. MCP Registries & Directories (Smithery / Glama / Awesome-MCP / Anthropic)

- **Name:** `PROclaim MCP`
- **Tagline:** Medical Context Protocol & Model — AI-native medical claim verification, CMS-1500/UB-04 scrubbing & X12 835 denial recovery.
- **Transport:** Streamable HTTP (`POST https://proclaim.zvalos.workers.dev/mcp`)
- **Discovery Manifest:** `https://proclaim.zvalos.workers.dev/.well-known/mcp.json`
- **LLMs.txt:** `https://proclaim.zvalos.workers.dev/llms.txt`
- **Tools (10):** `precheck_visit`, `scrub_claim`, `get_summary`, `list_claims`, `get_claim`, `update_claim_status`, `add_denial`, `parse_835`, `draft_appeal`, `list_connections`
