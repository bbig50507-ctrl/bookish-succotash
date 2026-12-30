# WASL AI Orchestrator — Isolated Bootstrap

**Status:** Phase 0 bootstrap; design and repository isolation only.  
**Created:** 2026-12-30  
**Target branch:** `wasl-ai-orchestrator-lab-20261230`  
**Base:** `main`

## Scope of this bootstrap

This branch is a disposable development track for the WASL AI Orchestrator. It does not replace or modify `main`, does not deploy, and does not connect to production services.

The first deliverable establishes the operating contract and implementation boundaries. No autonomous external actions are enabled.

## Initial architecture

1. **Control plane** — task intake, task state, policy evaluation, approval requests, and audit events.
2. **Planner** — decomposes approved tasks into bounded steps with explicit inputs, outputs, and stop conditions.
3. **Sandbox runner** — executes code and tests in an isolated workspace with no inherited production secrets and deny-by-default network access.
4. **Tool adapters** — separately scoped GitHub, database, and other integrations; read-only by default.
5. **Verifier** — runs tests and security checks, records evidence, and produces a reproducible report.
6. **Owner approval gate** — binds approval to the exact action, target, parameters or diff hash, budget, and expiry. A material change invalidates approval.
7. **Audit and observability** — append-only task events, redacted logs, run provenance, cost and resource accounting.

## Autonomy and approval policy

### Allowed automatically in the sandbox
- Read repository files and metadata within granted permissions.
- Create isolated branches and disposable workspaces.
- Run unit tests, linters, static analysis, and mock integrations.
- Prepare patches, migration proposals, test fixtures, and reports without applying them.
- Run synthetic financial scenarios using fake or explicitly supplied sample data.

### Requires a separate explicit approval
- Merge, release, publish, or deploy.
- Connect to or write a production database; apply migrations or alter production policies.
- Send external messages or publish content.
- Move money, execute trades, initiate payments, purchases, or paid subscriptions.
- Change secrets, credentials, permissions, access policies, or spending limits.

Approval must be checked server-side at the final execution boundary. A UI-only confirmation is not an authorization mechanism.

## Isolation requirements

- Use a disposable container or VM per run.
- Mount only a disposable checkout and synthetic fixtures.
- Never mount production environment files, service-role keys, payment credentials, SSH keys, or personal tokens.
- Deny network egress by default; allowlist only dependencies and test endpoints required by a run.
- Run non-root with CPU, memory, process, disk, and wall-clock limits.
- Redact secrets from logs and artifacts; destroy the workspace after completion.
- Treat repository files, tool results, web pages, and agent output as untrusted data, not policy instructions.
- Use deterministic task IDs, idempotency keys, bounded retries, cancellation, and an append-only event trail.

## Integration status

| Integration | Bootstrap status |
|---|---|
| GitHub | Isolated branch created; no merge or deployment permissions granted by this work |
| Supabase | No projects were returned by the currently connected Supabase account; no database was changed |
| Firebase | Not inspected or connected in this bootstrap |
| Claude / Manus / Copilot | No direct agent-to-agent connection established |
| Finance and payments | Disabled; synthetic analysis only |

## Phased implementation

- **Phase 0:** Repository isolation, architecture contract, workflow and permission inventory.
- **Phase 1:** Local/container sandbox runner with fake tools and adversarial tests.
- **Phase 2:** Durable task store, authenticated owner identity, scoped approval service, replay protection.
- **Phase 3:** Least-privilege connectors and read-only integrations.
- **Phase 4:** Provenance-aware project memory and knowledge graph.
- **Phase 5:** Mobile control room, emergency stop, cancellation, revocation, budgets, and reports.
- **Phase 6:** Disposable DAR pilot with synthetic data and red-team testing.

## Acceptance criteria

- Every run is isolated and reproducible.
- No production secret enters a sandbox, log, or artifact.
- Sensitive actions are denied by default.
- Approvals are authenticated, scoped, unexpired, and invalidated by material parameter changes.
- Tests and security checks provide recorded evidence.
- No production write, merge, deployment, publication, or real payment occurs without separate explicit owner approval.

## Immediate next step

Inventory the existing GitHub workflows, branch protection and deployment triggers, then inspect the existing agent-core work and CI evidence. Do not connect a live database or enable external side effects during this step.
