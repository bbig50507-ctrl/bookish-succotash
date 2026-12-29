# IMPERATOR — Integration Roadmap and Risk Register

**Audit date:** 2026-12-29  
**Current phase:** Discovery and architecture definition.

## Phase 0 — Inventory and boundaries (completed for available connectors)

- [x] Enumerate visible GitHub repositories and installation.
- [x] Check Supabase organizations/projects.
- [x] Check Render workspace availability without selecting one.
- [x] Check Stripe account mode.
- [x] Inspect Dar system map and trust engine source documentation.
- [x] Inspect Global Real Estate AI README.
- [x] Inspect saved WASL dashboard and financial brain artifacts.
- [x] Inspect saved Claude/Supabase worker workflow design.
- [x] Record unknown/unverified integrations and costs.
- [x] Preserve production and live financial boundaries.

## Phase 1 — Founder decisions and source-of-truth map

1. Confirm whether Dar and Global Real Estate AI are one product or two.
2. Select the authoritative database for each product.
3. Confirm the Render workspace and its environment before resource inspection.
4. Confirm the legal entity/product mapping for Stripe; remain in test mode.
5. Identify which phone apps/providers should be added to the expert inventory by sharing screenshots or names.
6. Agree on data classification, retention, review roles, and approval levels.

**Deliverable:** `SYSTEM_OF_RECORDS.md` and approved environment matrix.

## Phase 2 — Normalize task and event contracts

1. Review `agent/task.schema.json` in Dar.
2. Create a common task envelope with project, tenant, correlation ID, schema version, sensitivity, owner, acceptance criteria, and approval flag.
3. Define a common expert result envelope.
4. Add idempotency, retry limits, timeout policy, and dead-letter states.
5. Treat all external content and model output as untrusted.
6. Make audit events append-only and redact secrets and personal data.

**Deliverable:** versioned task/event schemas and contract tests.

## Phase 3 — Build the read-only central registry

1. Add the five Imperator documents to the isolated Dar development branch.
2. Maintain a service inventory with evidence date and confidence.
3. Maintain an expert registry and capability-to-tool matrix.
4. Add a status taxonomy: connected, configured, source-only, operationally verified, blocked, unknown.
5. Add a safe health-check report that does not mutate resources.

**Deliverable:** searchable service and expert registry.

## Phase 4 — Integrate one isolated vertical slice

Recommended first slice: Dar booking review, using synthetic data only.

1. Verify the task queue schema and RPCs in a non-production Supabase environment.
2. Verify the GitHub Actions worker exists in the intended repository and has least-privilege permissions.
3. Add mocked Anthropic responses for deterministic tests; use a real API only after secret and cost approval.
4. Ensure Claude can only return structured completeness suggestions.
5. Require human review for all booking decisions.
6. Add tests for retries, duplicate events, malformed payloads, prompt injection, and failed provider calls.

**Deliverable:** tested synthetic booking-review flow; no real booking or payment.

## Phase 5 — Product integration

For Dar:
- Add authoritative listings table and server-side ownership lookup.
- Connect Auth, listing management, booking Edge Function, notifications, and reviewer console.
- Add RLS tests and server-side authorization.
- Add provider webhooks only after provider selection and security review.

For Global Real Estate AI:
- Verify Firebase project and deployment pipeline separately.
- Build and test without enabling production deployment.
- Decide whether to consolidate with Dar before syncing user/listing data.

For WASL:
- Keep financial brain in paper mode.
- Add simulation ledger, risk limits, audit events, and deterministic backtests.
- Do not connect exchange keys until the founder explicitly requests a separate, reviewed project phase.

## Phase 6 — Security, reliability, and cost controls

- Threat model every public endpoint.
- Add rate limits, abuse controls, schema validation, and webhook signature verification.
- Run RLS and security advisor checks.
- Use separate development/staging/production credentials.
- Add budget alerts and per-agent usage ceilings.
- Require approval before creating paid infrastructure or changing plans.
- Add backup, recovery, incident response, and rollback plans.
- Complete privacy/legal review for each launch country before processing identity documents or biometrics.

## Risk register

| Risk | Severity | Current evidence | Mitigation |
|---|---|---|---|
| Supabase project unavailable in connected account | High | Project list returned empty | Confirm correct Supabase account/org; do not guess project |
| Render workspace selection ambiguity | Medium | One workspace listed but not selected | Ask founder to confirm workspace and environment |
| Firebase and Supabase overlap | High | Firebase architecture in one repo; Supabase architecture in Dar | Decide one system of record per product/domain |
| Claude workflow may be source-only | High | Saved workflow file; active workflow not verified | Locate workflow in repository, inspect runs, test with synthetic data |
| Client-supplied owner ID in booking contract | High | Dar trust-engine documentation identifies this gap | Derive owner from authoritative listing row server-side |
| KYC/biometric privacy exposure | Critical | Biometric verification requirements exist | Use specialist provider, minimize data, jurisdiction review, no raw biometric storage by default |
| Stripe test/live confusion | Critical | Current connected Stripe account is test mode | Separate test/live environments and explicit approval gate |
| Live exchange trading risk | Critical | WASL artifact is paper-only; exchanges not connected | Keep paper mode; no exchange credentials or live orders |
| Secret leakage through logs or repository | Critical | Worker expects service-role and Anthropic secrets | Use secret manager; redact logs; never commit/paste secrets |
| Agent prompt injection | High | Worker handles untrusted booking/customer text | Strict schema, tool isolation, untrusted-data boundary, human review |
| Cost overrun | Medium | No current billing data retrieved | Establish per-provider budgets and approval thresholds before paid usage |

## Cost and budget status

No current billing or usage data was retrieved for Supabase, Render, Firebase, Anthropic, GitHub, or Stripe. Therefore no numerical monthly estimate is asserted.

Known cost considerations from source artifacts:
- Firebase README states the described deployment workflow requires the Blaze plan.
- Anthropic API usage is expected by the saved worker design, but model, token volume, and current pricing were not verified.
- Stripe test mode does not establish live processing fees or payout eligibility.
- Render plan and resource usage remain unknown until the workspace is confirmed.

## Approval gates

Explicit founder approval is required before:
- selecting a cloud workspace for resource inspection when ambiguous;
- applying any Supabase/Firebase schema or security change to a live project;
- configuring or rotating secrets;
- deploying a service, function, or workflow;
- enabling live Stripe or any other payment flow;
- connecting exchange accounts or enabling trading;
- processing real identity documents, face biometrics, or sensitive personal data;
- deleting data, merging branches, or changing `main`.

## Next immediate action

Confirm the single Render workspace shown as `My Workspace` is the correct workspace to inspect, and identify whether it is development, staging, or production. Separately, confirm the Supabase account/organization that owns the intended Dar project, because the currently connected Supabase account returned no projects.
