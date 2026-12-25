# Dar AI — Isolated MVP kickoff

## Status
- Work branch: `dar/isolated-mvp` (branched from `main`).
- Production deployment, payment processing, and production configuration changes are out of scope until the owner explicitly approves them.
- Existing repository is currently a static Arabic-first accommodation discovery/booking prototype. It is not yet an autonomous AI agent.
- The existing `public/index.html` app is the clearer baseline for the customer-facing property experience. The root `index.html` is a separate earlier prototype with placeholder Supabase credentials and local demo booking logic. Do not merge these blindly.

## Product direction
Build Dar as a global, owner-first property operations product, then add an AI execution layer. The first sellable outcome should be measurable value for property owners: faster listing creation, lead qualification, inquiry handling, booking follow-up, and owner reporting. Guest discovery is the acquisition funnel; owner tools are the initial paid value.

## MVP sequence
1. **Baseline and safety**
   - Keep all work on this isolated branch.
   - Preserve the existing public app and sample data.
   - Do not add real payment rails, live messaging, or production secrets.
   - Treat all sample listings, prices, ratings, and bookings as demo data.
2. **Owner workflow prototype**
   - Owner workspace with property inventory, inquiry queue, booking pipeline, and simple revenue/commission summary.
   - Manual/demo data first; no external side effects.
3. **AI task runner (approval-gated)**
   - Accept a natural-language task, break it into steps, and show a proposed plan.
   - Read-only tools first (search/filter/list/report).
   - Draft-only actions next (listing descriptions, guest replies, follow-ups).
   - Require explicit human approval before sending messages, changing listings, confirming bookings, or any action with financial/production impact.
   - Log task, tool, inputs, outputs, approvals, and failures.
4. **Validation**
   - Test in isolated fixtures with synthetic owners, properties, inquiries, and bookings.
   - Verify permissions, tenant isolation, prompt-injection resistance, audit logs, and cost limits.
   - Measure owner time saved, qualified inquiry rate, response time, and conversion to paid plans.

## Initial architecture (keep it replaceable)
- **Web UI:** existing static frontend as the starting shell; separate owner workspace from guest discovery.
- **Application API:** authenticated, tenant-scoped endpoints for owners, properties, inquiries, bookings, and agent tasks.
- **Agent orchestrator:** planner + policy/approval gate + tool executor; no unrestricted shell/browser access in the first MVP.
- **Tools:** typed, narrow functions with allowlists and per-tool permissions. Start with internal read-only data and draft generation.
- **Data:** Supabase can be evaluated for auth and relational storage, but no project credentials are configured in the repository. Do not create or assume a live backend.
- **Observability:** append-only task/audit events, run status, token/tool usage, and per-task budget caps.

## Commercial model to test
- Free guest discovery to attract demand.
- Owner subscription for inventory, inquiry management, AI-assisted responses, and reports.
- Optional per-booking commission once real booking operations are legally and operationally ready.
- Paid setup/onboarding or premium automation for larger owners.
- Validate willingness to pay with owner interviews before adding expensive integrations.

## Guardrails
- No real payments or payment credentials.
- No production deployment, DNS changes, or production database migrations.
- No outbound emails, messages, or booking confirmations without explicit approval.
- No destructive data changes.
- Never expose service-role keys or other secrets in browser code or Git.
- Start with a small fixed test budget; stop and request approval before exceeding the previously discussed limit of 50 (currency/unit to be confirmed before any spend).

## First acceptance criteria
- The current public demo remains intact.
- A synthetic owner can be represented without accessing another owner's data.
- An AI task can be planned and previewed without executing external side effects.
- Every proposed action shows its target, expected change, and approval requirement.
- A run can be inspected after completion or failure.
