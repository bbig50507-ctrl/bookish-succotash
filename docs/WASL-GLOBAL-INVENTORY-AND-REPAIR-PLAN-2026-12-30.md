# WASL Global Intelligence — Repository Inventory & Repair Plan
Date: 2026-12-30
Repository: bbig50507-ctrl/bookish-succotash
Target branch: wasl-ai-orchestrator-lab-20261230
Mode: source inspection and documentation only

## Executive summary

The repository contains useful but partially overlapping foundations for WASL and DAR: a static Arabic-facing frontend, a Node.js API, an agent-management core, multiple database schema generations, automation workflows, and product/security documentation. The immediate priority is to establish one canonical architecture and evidence-backed system inventory before connecting more agents or enabling live data flows.

This report is based on repository files inspected on the target branch. It is not a live penetration test, runtime health check, hosted Supabase inspection, or deployment verification.

## Verified repository map

| Domain | Main files | Observed role |
|---|---|---|
| Product and UI | index.html, public/index.html, public/app.js, public/styles.css | Current web UI and static assets |
| API | server/index.js, server/package.json | Node/Express API and Supabase client setup |
| Agent foundation | server/agent-core.js, server/agent-core.test.js | Task state, events, memory, approvals, local stores |
| Database | supabase-schema.sql, supabase/migrations/*.sql | Historical booking/task schema and newer product schema drafts |
| Automation | .github/workflows/*.yml | CI, Pages deployment, booking-task worker |
| Product docs | README.md, PRODUCT_BRIEF_AR.md, plan.md, TODO.md | Scope, assumptions, current limitations |
| Platform docs | docs/WASL-*.md, docs/AGENT-*.md | Architecture, audit, agent and integration plans |

## Verified findings

### 1. API authentication has been improved in source
- server/index.js verifies the bearer token using Supabase Auth getUser().
- Booking routes use a client carrying the verified user's JWT and derive guest_id from the authenticated user.
- Task event and debug task endpoints are disabled with 404 responses.
- These are source-level observations. End-to-end verification against a connected disposable Supabase database is still required.

### 2. Frontend integration is not configured
- public/supabase-config.js contains empty URL and anonKey values.
- public/config.js still contains localhost API and placeholder Supabase settings plus older demo property data.
- Do not add production credentials to browser files. Confirm which config files are actually imported before changing or deleting legacy configuration.

### 3. Database model generations are not yet unified
- supabase/migrations/001_wasl_core_schema.sql defines profiles, properties and bookings using guest_id/property_ref and a global multi-currency direction.
- supabase/migrations/20261009000000_initial_mvp.sql defines profiles, listings and booking_requests with a SAR/halalas-specific model.
- supabase-schema.sql defines a separate historical bookings/tasks/task_results/task_events worker model.
- These are distinct schema generations and cannot safely be treated as a single ordered production migration set without a canonical model, migration history review, and compatibility tests.
- The API currently writes bookings with guest_id, property_ref, check_in, check_out, guest_count, customer_note and pending_review. A candidate canonical schema must support that contract or the API must be deliberately migrated with compatibility tests.

### 4. Agent core is a foundation, not a connected autonomous platform
- server/agent-core.js provides task transitions, bounded retries, events, typed memory and approval records.
- InMemoryAgentStore and JsonFileAgentStore are prototypes; the JSON store is single-process and not suitable for multi-instance concurrency.
- Current approval records are not bound to an exact resource and canonical parameter/diff hash, and authorizeAction does not consume a one-time approval. This must be redesigned before any sensitive execution adapter is connected.
- The core is not evidence that Claude, Supabase, GitHub, or other agents are already communicating with each other.

### 5. Automation needs a dedicated threat and permission review
- process-supabase-tasks-event.yml can be invoked by repository_dispatch, workflow_dispatch and a five-minute scheduled scan.
- It receives Supabase service-role and Anthropic credentials from GitHub Secrets and invokes worker RPCs. It asks Claude for a constrained review result, validates the JSON response, and records task completion/failure through RPCs.
- The workflow declares contents: read, but the database service-role credential remains highly privileged. Verify the exact RPC SQL, task ownership, RLS/definer boundaries, retry behavior, prompt-injection resistance and secret exposure before treating this as safe for live workloads.
- deploy-pages.yml deploys public/ on pushes to main affecting public/** or the workflow, and also supports manual dispatch. No deployment was initiated by this audit.

### 6. Documentation drift exists
- Some older audit and architecture text describes API weaknesses that are no longer present in the current server/index.js source.
- The README is more recent about the API's bearer-token behavior, but also states that it remains untested against a connected database.
- Keep historical audit records intact; use this report as the current source-review snapshot and update older documents only through separately reviewed edits.

## Priority repair backlog

### P0 — Establish truth and prevent unsafe activation
1. Mark every schema file as canonical, legacy, or proposal; do not apply any migration remotely.
2. Inspect all SQL migrations in full and compare table/function/policy definitions against server routes and worker RPC calls.
3. Inspect every GitHub workflow trigger, permissions block, environment and secret reference.
4. Confirm the exact active frontend entrypoint and which configuration files it imports.
5. Keep production writes, deployments, merges to main, real payments and secret/permission changes disabled.

### P1 — Canonical data and identity
1. Select the canonical global property/booking model, with currency stored in integer minor units and explicit currency codes.
2. Define role/ownership rules for guest, host, moderator and platform operator.
3. Specify booking lifecycle, conflict handling, quote calculation, cancellations, fees, taxes and audit history.
4. Write forward-only migrations for a disposable database and test RLS against multiple synthetic users.
5. Add API integration tests for authentication, ownership, invalid dates, immutable fields and booking races.

### P2 — Safe orchestration
1. Replace JSON file persistence for shared use with a transactional Postgres adapter.
2. Add leases, idempotency keys, bounded retries, concurrency controls, cancellation and crash recovery.
3. Bind each approval to authenticated approver, task, action, target resource, canonical parameter/diff hash, expiry and one-time consumption.
4. Enforce authorization at the final tool-execution boundary, not only inside model planning.
5. Add provenance to every finding: source file/line, observation time, confidence, and whether it is code evidence or runtime evidence.

### P3 — Global data-flow visibility
1. Create a connector registry with provider, environment, scope, last checked time, health, and permissions.
2. Add normalized event envelopes with event_id, source, entity_id, occurred_at, schema_version, correlation_id and idempotency_key.
3. Build a read-only observability dashboard for services, queues, tasks, errors, data freshness and approvals.
4. Add redacted audit logs and cost/usage reporting.
5. Add market intelligence only after identifying trusted sources and separating observed market data from hypotheses and model-generated estimates.

## Required evidence labels

- VERIFIED_SOURCE: confirmed in repository source.
- DOCUMENTED_ONLY: stated in docs but not tested.
- RUNTIME_VERIFIED: confirmed by a controlled runtime check.
- EXTERNAL_UNCONFIRMED: connector or hosted service not verified.
- PROPOSED: design recommendation only.
- BLOCKED: cannot proceed safely until a dependency or approval is resolved.

Never present a planned connector as connected, a draft schema as deployed, a predicted earning as collected revenue, or a passing unit test as proof of production security.

## Next controlled engineering step

Create a machine-readable file inventory and a route/schema/workflow cross-reference. Then run existing local unit and static checks in an isolated environment with no production secrets and no network egress. Report exact commands, exit codes and artifacts. Do not deploy, merge, apply migrations, enable payments, or change provider secrets.

## Safety boundary

This report does not authorize a production connection, database read/write, migration, deployment, publication, merge to main, payment, transfer, secret rotation or permission change. Each requires separate explicit approval after the exact target, diff, credentials scope and side effects are shown.


## Branch inventory snapshot

The GitHub branches endpoint returned 20 branches, including main and the current lab branch. Recursive Git tree inspection completed for all 20 branch heads; none of the returned trees was truncated.

| Branch | Tracked tree entries |
|---|---:|
| agent-platform-foundation | 64 |
| automation/dar-safe-development-pipeline | 52 |
| copilot/update-local-development-docs | 84 |
| copilot-plans | 57 |
| crispy-giggle | 84 |
| dar/isolated-mvp | 82 |
| feat/dar-commercial-foundation | 49 |
| feat/dar-listing-fees-foundation | 52 |
| feat/full-stack-booking-ui | 28 |
| feat/github-pages-deploy | 29 |
| feat/supabase-claude-worker-setup | 27 |
| feature/arabic-stays-prototype | 22 |
| integration/wasl-dar-unified-platform | 82 |
| main | 85 |
| miniature-guacamole | 59 |
| refactored-chainsaw | 87 |
| supabase-claude-integration | 87 |
| v0/bbig50507-4842-d48ed400 | 8 |
| vercel/install-vercel-speed-insights-twgd8k | 84 |
| wasl-ai-orchestrator-lab-20261230 | 87 |

The union of paths observed across these branch trees contains 113 distinct file paths. Tree entry counts include directories as well as files; they are not counts of source files alone. This is a structural inventory, not a semantic merge-readiness assessment. No branch was merged, rebased, deleted, or modified as part of this scan. Next compare branch commits and high-value files by domain to identify reusable work, conflicting implementations, and abandoned prototypes.
