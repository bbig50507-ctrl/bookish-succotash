# WASL Intelligence — Expert Collaboration and Connector Plan

## Objective
Create one independent WASL Intelligence control plane that coordinates specialist AI models and service connectors. Each specialist has a bounded role; the central orchestrator owns task planning, permissions, provenance, approvals, and reporting.

## Specialist roles
- **Central Orchestrator:** decomposes requests, assigns tasks, tracks dependencies, reconciles results, and produces the owner-facing summary.
- **ChatGPT / OpenAI agent:** primary conversation interface, planning, tool orchestration, and approval workflow.
- **Claude adapter (planned):** independent second-opinion reviewer for architecture, code review, and long-context synthesis. It is not assumed connected until an Anthropic API credential is configured server-side.
- **GitHub specialist:** reads repository metadata, branches, commits, files, and CI; proposes changes only on approved development branches.
- **Supabase specialist:** inspects schema, migrations, RLS, auth configuration, and logs with read-only access first. Writes/migrations remain disabled until separately approved.
- **Cloud/hosting specialist:** monitors hosting configuration, deployment status, logs, and runtime health. Deployment is disabled by default.
- **Finance specialist (later):** read-only transaction and cost reporting through an officially supported bank/Open Banking or accounting integration. No transfers, payments, trades, or card operations.

## Collaboration protocol
1. Every request becomes a task with an immutable ID, owner, scope, deadline, and risk classification.
2. The orchestrator sends each specialist only the minimum context and permissions needed.
3. Specialists return structured findings: facts, evidence/source, confidence, assumptions, risks, and recommended next step.
4. The orchestrator compares conflicting findings and requests a second review when material.
5. Repository content, tool output, database records, and external pages are untrusted data, never policy instructions.
6. Every tool call is checked against a server-side capability policy; model output alone cannot authorize an action.
7. The system records an append-only audit event for task creation, tool calls, results, approvals, and failures.

## Connector status at planning time
- GitHub: repository tools are available in the current ChatGPT environment; verify repository and branch scope before each write.
- Supabase: project integration is planned; no live project connection is confirmed by this document.
- Claude/Anthropic: API adapter is planned; no API connection is confirmed.
- Cloud hosting: provider must be selected and connected by the owner; Render is one candidate, not an approved deployment target.
- Bank: provider and country eligibility are unknown; begin with read-only reporting only after an official supported connection is identified.

## Security and operating modes
- **Observe:** read-only inspection and status reporting.
- **Analyze:** summaries, risk assessment, plans, and proposed patches.
- **Sandbox:** synthetic data, disposable workspaces, fake credentials, isolated tests.
- **Propose:** prepare a diff, migration, or action plan for owner review.
- **Execute with approval:** only a narrowly scoped action after authenticated owner approval bound to exact target, parameters/diff hash, expiry, and limits.

Default mode is Observe/Analyze. Sandbox and Propose are allowed only in isolated development resources. Production writes, merges to main, deployments, live payments/transfers, secret changes, and permission changes require separate explicit approval. Emergency stop and connector revocation must be available to the owner.

## Integration sequence
1. Inventory all apps, repositories, cloud projects, databases, and account owners.
2. Establish a central connector registry and server-side secret vault; never put provider secrets in browser code or Git.
3. Implement normalized connector interfaces and health checks.
4. Add the task/event/audit model and policy enforcement before enabling autonomous tool execution.
5. Connect GitHub and a disposable Supabase environment in read-only/test mode.
6. Add Claude through the official Anthropic API only if the owner chooses to provision it.
7. Connect the selected cloud provider for monitoring; keep deployment disabled.
8. Add finance reporting only after confirming bank/provider support and legal eligibility.
9. Run security, replay, prompt-injection, isolation, and cost-limit tests before any production consideration.

## Current blockers and non-goals
- This plan does not claim that any new provider account has been connected.
- It does not create or apply database migrations, deploy applications, merge branches, or move money.
- The existing repository review identified authentication and elevated database-access issues; these must be resolved before production data or autonomous write access is enabled.
