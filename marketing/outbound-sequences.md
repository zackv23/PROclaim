# PROclaim MCP — Automated Outbound Sequences

## Sequence A: Urgent Care & Multi-Provider Practice Owners

### Email 1 — Day 0 (The Two-Leakage Hook)
**Subject:** {{practice_name}} — what your 835s never show you
**Body:**
Hi {{first_name}},

Most urgent care and primary care groups track payer denials — usually 8–12% of claims.

What never shows up on an 835 remittance is front-end leakage: visits billed at 99213 when the documented MDM or time supports 99214, plus in-clinic nebulizers, rapid tests, splints, and IM injections that were documented in the chart but never made it onto the CMS-1500.

We built **PROclaim MCP** (Medical Context Protocol & Model) so your AI or billing team catches BOTH before submission — and automates X12 835 denial appeals after.

- Zero upfront cost (3% on denied pre-auths + ⅓ on other denials)
- Up to **$5,000** in year-end matched protocol credit through Dec 31
- Live synthetic sandbox (test a note in 10 seconds, no login): https://proclaim.zvalos.workers.dev/?utm_source=outbound&utm_campaign=practice_owners#live-model

Worth a 2-minute look at what {{practice_name}} could recover this year?
https://proclaim.zvalos.workers.dev/?utm_source=outbound&utm_campaign=practice_owners#roi

— Zack
PROclaim MCP | Medical Context Protocol & Model

### Email 2 — Day 3 (Proof & Safety)
**Subject:** Re: {{practice_name}} — zero black-box coding
**Body:**
Hi {{first_name}},

Quick follow-up because the #1 question clinicians ask is: *"Will AI over-code us into a Medicare audit?"*

No. PROclaim MCP is deterministic and bidirectional — it flags over-coded visits just as strictly as under-coded ones, and every single flag quotes the exact sentence from the visit note. Nothing ever changes on a claim without clinician or certified coder sign-off.

You can run our CMS-1500 scrubber and AMA 2021 E/M model live here: https://proclaim.zvalos.workers.dev/?utm_source=outbound&utm_campaign=practice_owners_f2#live-model

Happy to activate your $5,000 year-end credit tier if you'd like to run a synthetic batch first.

— Zack

### Email 3 — Day 7 (5-Minute Setup)
**Subject:** 5-minute EHR Quick Connect (no IT project)
**Body:**
Hi {{first_name}},

No VPN, no 90-day implementation. Create an account, sign the HIPAA release, and send one 7-day encrypted EZ Quick Connect link to your biller — or drop an X12 835 file directly to see recoverable dollars immediately.

Lock in up to $5,000 in matched protocol credit before Dec 31:
https://proclaim.zvalos.workers.dev/signup.html?utm_source=outbound&utm_campaign=practice_owners_f3

— Zack

---

## Sequence B: Healthcare AI / Ambient Scribe / EHR Builders

### Email 1 — Day 0 (MCP Infrastructure Pitch)
**Subject:** Give {{company_name}}'s AI agents a deterministic medical claims MCP
**Body:**
Hi {{first_name}},

If {{company_name}}'s clinicians or agents are generating visit notes, you already know LLMs shouldn't guess CPT codes, Modifier 25 rules, or CMS-1500/UB-04 payer edits.

We launched **PROclaim MCP** — a remote Streamable HTTP MCP server (`POST /mcp`) + deterministic clinical-billing model:
- `precheck_visit`: AMA 2021 E/M (MDM + time), missed add-ons, Modifier 25 — quotes exact note evidence
- `scrub_claim`: 29 CMS-1500/837P & UB-04/837I checks + runtime CMS NCCI/MUE loaders
- `parse_835` & `draft_appeal`: end-to-end remittance parsing and CARC triage

100% exact match / precision / recall across 2,000 synthetic claims.
Discovery manifest: https://proclaim.zvalos.workers.dev/.well-known/mcp.json
Protocol spec: https://proclaim.zvalos.workers.dev/protocol.html?utm_source=outbound&utm_campaign=ai_builders

Want an API/MCP sandbox key to plug into {{company_name}} this week?

— Zack
PROclaim MCP — We're not a feature, we're a category.
