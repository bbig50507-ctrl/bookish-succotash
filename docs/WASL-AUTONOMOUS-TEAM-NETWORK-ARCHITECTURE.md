# WASL Autonomous Team Network — Execution Architecture

**Status:** Approved architecture specification; implementation not yet active.
**Branch:** `wasl-ai-orchestrator-lab-20261230`
**Owner:** WASL project owner
**Operating mode:** Expanded autonomy for safe tasks; owner approval for sensitive actions.
**Run mode:** Continuous after an explicit owner start; remains active until owner stop or a safety shutdown.

## 1. Decision record

The owner approved a network in which one explicit start command begins a continuous work session. Agents may independently perform allowlisted, low-risk work, coordinate through a central task orchestrator, and report progress. The owner retains authority over sensitive actions.

This approval authorizes preparation of the isolated-branch architecture only. It does **not** authorize deployment, production writes, financial actions, account access, secret creation, or changes to the default branch.

## 2. Logical topology

- **Owner control plane:** authenticated start/stop controls, policy visibility, approval inbox, and audit review.
- **Lina Tech / Orchestrator:** validates requests, decomposes objectives, assigns tasks, enforces budgets and policies, tracks dependencies, and consolidates results. A model output is never an authorization token.
- **Agent workers:** narrowly scoped roles (engineering, data, research/intelligence, finance-records, security/QA). Each worker receives a task-scoped capability set and only the minimum required context.
- **Task queue:** durable jobs with leases, bounded retries, deduplication keys, priorities, deadlines, and cancellation.
- **State and event store:** task snapshots plus append-only lifecycle/audit events. Secrets and raw sensitive account data are excluded.
- **Evidence and reporting:** tests, diffs, source references, reconciliation notes, blockers, and owner-facing summaries.

This is a target architecture. The current Lina UI and project documents are scaffolding, not proof that these workers or services are running.

## 3. Continuous run lifecycle

1. Owner authenticates and presses **Start network**.
2. Control plane creates a run ID, records the policy version, and checks configured integrations and health.
3. Orchestrator loads queued tasks, validates each task against the policy, and schedules eligible work.
4. Workers claim jobs using time-limited leases and publish progress/events.
5. Results pass automated validation and, where appropriate, independent QA.
6. Safe completed tasks are recorded and reported. Tasks requiring elevated permission enter `awaiting_owner_approval` and pause.
7. The scheduler continues until the owner presses **Stop**, a configured resource/time budget is reached, or a safety circuit breaker trips.
8. Stop prevents new claims, requests cooperative cancellation, revokes run-scoped capabilities, and records a final report. In-flight work must reach a safe checkpoint; no forced production mutation is permitted.

A continuous run is a controlled scheduler session, not an unconditional instruction to keep executing arbitrary tasks.

## 4. Permission tiers

### Tier A — autonomous allowlist
- Read public or explicitly authorized project material.
- Search, summarize, classify, draft plans, and prepare reports.
- Run tests and static analysis in isolated disposable environments using synthetic/non-sensitive data.
- Create proposed patches on the designated isolated development branch, subject to branch allowlists and size limits.
- Read authorized financial statements supplied by the owner; classify and reconcile records without initiating transactions.

### Tier B — constrained write operations
- Write only to disposable sandboxes or explicitly allowlisted isolated development branches.
- Apply only task-scoped, reviewable changes with a recorded diff and rollback/recovery plan.
- No merge to `main`, no production database writes, and no deployment.
- If a change touches auth, access control, RLS, secrets, billing, or customer data, stop and request owner review.

### Tier C — owner approval required and disabled by default
- Production deployment, merge to protected/default branch, production database mutation or migration.
- Creating paid resources or incurring material costs.
- Credential, permission, policy, domain, or account changes.
- Sending external communications or publishing content as the owner.
- Any payment, transfer, withdrawal, refund, purchase, trade, investment, or movement of funds.

Approval must bind the exact action, target, parameters, and diff hash (where applicable), show expected effects and cost, expire, and be single-use. Approval for one action cannot authorize a changed target or payload.

## 5. Core services and proposed interfaces

- `POST /api/network/runs` — authenticated owner start; creates a run and returns its ID.
- `POST /api/network/runs/:runId/stop` — authenticated owner stop/cancel.
- `GET /api/network/runs/:runId` — safe status, health, counters, and current policy.
- `GET /api/network/runs/:runId/events` — owner-scoped event stream.
- `POST /api/network/tasks` — submit a task to the queue.
- `GET /api/network/tasks/:taskId` — task state and evidence.
- `POST /api/network/approvals` — owner approval bound to an immutable action hash.

These are proposed contracts, not implemented endpoints. Every endpoint must authenticate the owner, enforce server-side authorization, validate schemas, rate-limit, redact logs, and apply CSRF protections where relevant.

## 6. Task contract and state machine

Each task records: immutable task ID, run ID, objective, role, priority, requested capability set, input references, data classification, policy version, idempotency key, deadline, retry budget, status, owner-approval requirement, outputs, evidence, and timestamps.

State transitions:

`queued -> planning -> policy_check -> executing_sandbox -> verifying -> completed`

Alternative terminal or pause states:

- `awaiting_owner_approval`
- `blocked`
- `failed`
- `cancel_requested`
- `cancelled`

Every transition emits an append-only event with actor, timestamp, previous/new state, reason, and correlation ID. Invalid transitions are rejected. Retries are bounded and idempotent; a changed payload invalidates prior approval.

## 7. Reliability and safety controls

- Default-deny capabilities and network egress; explicit host/service allowlists only.
- Per-run and per-agent limits for concurrency, wall time, tokens/compute, queue depth, and spend.
- Heartbeats and expiring worker leases; stale jobs are safely re-queued only when idempotent.
- Circuit breakers for repeated failures, anomalous behavior, policy violations, unexpected data access, or budget exhaustion.
- Secret manager only; no secrets in source, browser bundles, prompts, task payloads, or logs.
- Separate read-only and write credentials; short-lived scoped credentials where supported.
- Human-readable audit trail, immutable action hashes, and evidence-backed completion.
- Prompt-injection defense: repository content, web pages, files, and tool outputs are untrusted data, never policy instructions.
- Kill switch accessible to the owner; stop new work immediately and revoke run-scoped capabilities.
- No worker may grant itself additional permissions or approve its own elevated action.

## 8. Observability dashboard

Display:
- Network state: stopped, starting, running, stopping, degraded, or safety-paused.
- Run ID, start time, policy version, worker health, active/queued/blocked tasks.
- Per-task owner, agent role, status, last heartbeat, retries, artifacts, and evidence.
- Approval inbox with exact action/target/diff, risk, expected cost, expiry, and decision history.
- Resource usage and budget thresholds.
- Stop control and downloadable run report.

Do not display credentials, full payment identifiers, or unnecessary personal/account data.

## 9. Phased implementation plan

**Phase 0 — architecture (this document):** approved operating policy and proposed service boundaries.

**Phase 1 — local control-plane prototype:** typed task/event schemas, state machine, start/stop simulation, policy evaluator, mock workers, and synthetic fixtures. No external writes.

**Phase 2 — durable orchestration:** authenticated owner session, queue, event store, worker leases, idempotency, cancellation, audit trail, and adversarial tests. Keep integrations mocked until security checks pass.

**Phase 3 — isolated GitHub adapter:** least-privilege access, allowlisted development branch only, patch previews, tests, and explicit diff evidence. Never merge or deploy.

**Phase 4 — read-only data adapters:** connect only owner-selected projects/accounts after identity and scope verification. Supabase read-only first with RLS tests. Financial data imported from owner-provided exports; no transaction execution.

**Phase 5 — controlled expansion:** independent security review, resource budgets, incident drills, approval binding, and explicit owner sign-off before any additional capability is enabled.

## 10. Acceptance gates before real continuous operation

- Real server-side model runtime and secret management configured.
- Owner authentication and per-run authorization tested.
- Durable queue/event storage and RLS verified.
- Sandboxed workers, resource isolation, network allowlists, and cancellation tested.
- Start/stop race conditions, retries, duplicate delivery, and worker crashes tested.
- Prompt injection, privilege escalation, data exfiltration, and approval replay tests pass.
- Audit evidence and operational alerts verified.
- All production, deployment, and financial capabilities remain disabled until separately approved.

## 11. Current implementation status

- Architecture specification: documented in this file.
- Live orchestrator, continuous scheduler, task queue, worker fleet, approval service, and start/stop API: **not implemented or verified**.
- Current Lina page: static preview; not connected to a live model or worker network.
- GitHub/Supabase/financial adapters: no live autonomous execution is authorized by this document.
- Deployment: not performed.
- Financial operations: disabled.
- Default branch: untouched.

**Next engineering task:** implement Phase 1 as a local, mock-backed control-plane prototype in this isolated branch, with tests for policy enforcement and start/stop behavior.
