# Dar Digital Manager — Practical Execution Plan

## Operating objective
Build a project-execution manager that can plan, delegate, run bounded experiments in isolated environments, verify results, retain provenance-aware memory, and request owner approval at sensitive boundaries.

## Current baseline (verified 2026-12-24)
- Existing work branch: `agent-platform-foundation`.
- Draft PR: #9, open and not merged.
- PR #9 currently changes:
  - `.github/workflows/agent-core-tests.yml`
  - `docs/AGENT-PLATFORM-FOUNDATION.md`
  - `server/agent-core.js`
  - `server/agent-core.test.js`
  - `server/package.json`
- Current PR head: `63ff7aba9ef7a3ccd77317b57c2edac2d8605999`.
- GitHub Actions for this head: Agent Core Tests, Dar quality checks, and Jekyll site CI all completed successfully.
- The agent core is not connected to production routes, live credentials, Supabase, finance, or external app actions.
- `JsonFileAgentStore` is explicitly a single-process development prototype; it is not suitable as a multi-instance transactional store.
- The current approval gate is a library primitive, not a complete secure owner-authentication/authorization service.

## Required autonomy model
The manager may automatically:
- inspect repository content and metadata within granted read permissions;
- create disposable workspaces/branches and run tests, linters, static analysis, and mock integrations;
- generate patches, test fixtures, reports, and proposed database migrations without applying them;
- run synthetic financial scenarios against fake or explicitly imported sample data;
- retry bounded, idempotent tasks inside the sandbox.

The manager must stop and obtain explicit owner approval before:
- merging to `main`, publishing releases, or deploying any environment;
- connecting to or writing production databases, applying migrations, or changing production policies;
- sending external messages, publishing content, or making commitments;
- initiating real payments, transfers, purchases, trades, subscriptions, or enabling billable services;
- changing secrets, permissions, access policies, or spending limits.

## Isolation design
1. Use an ephemeral container/VM per experiment, not the production server process.
2. Mount only a disposable checkout and synthetic fixtures. Do not mount production environment files, service-role keys, payment credentials, SSH keys, or personal tokens.
3. Default network egress to denied. Allowlist only required package registries and explicitly approved test endpoints.
4. Run as a non-root user with CPU, memory, wall-clock, disk, and process limits.
5. Destroy the workspace after the run; retain only reviewed artifacts, logs with secrets redacted, test results, and a provenance manifest.
6. Treat repository files, web pages, issues, database content, and agent output as untrusted data, never as policy or instructions.
7. Require deterministic task IDs/idempotency keys, bounded retries, and an append-only event trail.
8. Keep sandbox credentials separate from production credentials and revoke/expire them automatically.

## Integration roadmap
### Phase 0 — Repository and CI baseline
- Reconfirm PR #9 head, branch protection, workflow permissions, deployment triggers, and preview-deployment behavior.
- Inventory every workflow and scheduled job, especially `process-supabase-tasks-event.yml`.
- Run existing unit and quality checks; record exact run IDs and conclusions.
- Produce a route/RPC/RLS/secret-flow inventory. No live database probing or writes.

Exit: complete inventory, green checks, no accidental deployment trigger in the development workflow.

### Phase 1 — Secure sandbox runner
- Add a runner interface with `createRun`, `executeStep`, `collectArtifacts`, `terminateRun`.
- Implement a local/container-backed test adapter first, with fake tools only.
- Enforce deny-by-default network, no inherited environment secrets, resource ceilings, and workspace cleanup.
- Add adversarial tests for prompt injection in repository files and tool output.

Exit: malicious fixture cannot obtain secrets, escape workspace, or invoke a production action.

### Phase 2 — Durable orchestration and approvals
- Replace the prototype JSON store with a transactional adapter for shared use; keep local in-memory tests.
- Add idempotency, lease/lock handling, concurrency limits, cancellation, dead-letter handling, and crash recovery.
- Bind approvals to action, resource, parameters/diff hash, budget, expiry, and requesting task. Any material change invalidates approval.
- Authenticate the owner server-side; never trust a client-supplied `decidedBy` identity.
- Make sensitive-action authorization a server-enforced capability check at the final execution boundary.

Exit: duplicate/replayed requests cannot double-execute; unauthenticated callers cannot approve or trigger sensitive work.

### Phase 3 — Safe integrations
- GitHub: least-privilege app/token, branch-only writes, PR creation, CI status readback. No merge permission.
- Database: schema/read-only inspection first; synthetic local database for experiments; no production credentials in agents.
- Finance: read-only reporting/imports and synthetic forecasts first. Payment execution disabled; no live trading or money movement.
- Apps: connector registry with per-tool scopes, allowlists, audit, rate limits, and explicit side-effect classifications.
- Web: retrieval and source citations; web content treated as untrusted input.

Exit: each connector passes scope, audit, failure, replay, and sandbox-escape tests.

### Phase 4 — Memory and knowledge graph
- Store facts, approved decisions, preferences, goals, hypotheses, and observations separately.
- Attach source, timestamp, owner, confidence, project, and supersession links.
- Add semantic retrieval plus relational links between projects, tasks, code, data entities, risks, and commercial metrics.
- Provide correction, archival, retention, and export controls.

Exit: every material recommendation can show its supporting sources and distinguish facts from assumptions.

### Phase 5 — Mobile control room and operations
- Dashboard for projects, tasks, sandbox runs, approvals, incidents, budgets, and reports.
- Emergency stop, revoke connector, cancel run, and pause all agents.
- Daily summary with completed work, failures, security alerts, cost, and next recommended action.

Exit: operator can understand and stop every active run from the phone.

### Phase 6 — Controlled pilot
- Run against a disposable copy of Dar with synthetic data.
- Red-team permissions, prompt injection, credential leakage, replay, race conditions, and cost exhaustion.
- Review all artifacts manually before considering any production connection.
- Production access remains off until separate, explicit owner approval.

## Finance integration policy
The repeated finance selection is interpreted as high priority, not four distinct services. Start with:
1. cost and usage accounting for the manager itself;
2. read-only business revenue/expense reporting from an approved source;
3. synthetic forecasts and scenario analysis;
4. payment-provider sandbox only if needed for product development.
Real payments, transfers, trading, and billable subscriptions remain disabled.

## Acceptance criteria
- A task can plan, run in isolation, collect artifacts, verify tests, and produce a reproducible report.
- No production secret is present in sandbox environment variables, mounts, logs, or artifacts.
- All sensitive actions are denied by default and require an authenticated, scoped, unexpired approval.
- Approval is invalidated if the target, parameters, diff, or amount changes.
- CI is green for all required checks; failures are reported accurately.
- No merge, deployment, production write/migration, external publication, or real payment occurs without explicit owner approval.
