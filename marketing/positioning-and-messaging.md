# PROclaim MCP — Category Positioning & Messaging Playbook

## Core Category Thesis
- **Brand:** PROclaim MCP
- **Category Name:** Medical Context Protocol & Model
- **Signature Tagline:** *"We're not a feature. We're a category."*
- **One-Liner:** *"Not software a human logs into — infrastructure that AI talks to."*
- **Live Site:** `https://proclaim.zvalos.workers.dev`
- **MCP Endpoint:** `POST https://proclaim.zvalos.workers.dev/mcp`

## Why This Wins
Payers already run automated rules engines to deny 8–15% of submitted claims. Meanwhile, practices fight back with fragmented human click-queues 45 days too late — while silently losing another 1.5–3% on the front end from under-coded E/M visits and documented but unbilled in-office procedures (which never appear on an 835).

**PROclaim MCP** replaces point-solution RCM widgets with two unified primitives:
1. **The Protocol (MCP):** A Streamable HTTP JSON-RPC 2.0 server with 10 native tools that Claude, EHR copilots, and autonomous RCM agents connect to in 5 minutes.
2. **The Model (Clinical-to-Claim Engine):** Deterministic, negation-aware AMA 2021 E/M auditing, missed add-on & Modifier 25 detection, 29 CMS-1500/UB-04 claim-scrubber edits, runtime CMS NCCI/MUE loaders, X12 835 CARC triage, and appeal drafting — quoting exact chart sentences with zero black-box hallucinations.

## ICP Matrix
| Segment | Primary Pain | Proof Hook | Primary Offer |
|---|---|---|---|
| **Urgent Care Groups (3–25 providers)** | High volume of 99213/99214 visits + missed rapid tests, splints, nebulizers, IM drugs & Modifier 25 | Live Visit Note Model (`/#live-model`) + 100% score on 2,000 synthetic claims | $5,000 year-end matching credit, $0 upfront |
| **Independent Primary Care / Multi-Specialty** | 8–12% denial rate + under-coding + staff burnout chasing CARC 197/50/16 appeals | ROI Calculator (`/#roi`) + 3% pre-auth / ⅓ other success-aligned pricing | $1,000–$5,000 matching credit |
| **RCM & Medical Billing Companies** | Low margin per biller; manual 835 parsing & reconsideration drafting | `POST /mcp` + `POST /api/ingest` + `parse_835` → `draft_appeal` automation | Volume partner rollout via EZ Quick Connect |
| **AI EHR / Scribe / Healthcare Agent Builders** | Need deterministic coding & CMS-1500/UB-04 validation without hallucinated CPT codes | `/.well-known/mcp.json` + `/llms.txt` + `precheck_visit` & `scrub_claim` tools | Direct MCP integration in <5 min |

## Objection Playbook
- **"Will AI upcode us into an audit?"** — Bidirectional accuracy: PROclaim catches over-coding (e.g., viral URI billed as 99214) just as aggressively as under-coding, and never modifies a claim without certified coder / clinician confirmation.
- **"We already have a clearinghouse scrubber."** — Clearinghouses check EDI syntax (`pyx12` catches only 178 of 721 seeded errors). Clearinghouses never read the clinician's visit note to catch under-coding, missed add-ons, or Modifier 25 gaps.
- **"What about HIPAA?"** — Hard HIPAA release & BAA gate blocks all uploads, ingest, and MCP tool calls until signed; AES-GCM encryption at rest; zero storage on stateless precheck/scrub calls; one-click account deletion.
