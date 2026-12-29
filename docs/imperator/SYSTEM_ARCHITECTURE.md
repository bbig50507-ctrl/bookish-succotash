# IMPERATOR — Central Intelligence Architecture

**Version:** 0.1  
**Audit date:** 2026-12-29  
**Mode:** Read-only inventory and proposed architecture; no central runtime has been deployed.

## Architectural objective

Create a controlled orchestration layer that turns a founder request into validated tasks, routes each task to a specialist, collects evidence, checks results, and requests human approval before consequential actions.

The central brain is an orchestrator, not a superuser. Each connected service remains authoritative for its own domain.

## Logical architecture

```mermaid
flowchart TD
    F[Founder / Product Owner] --> C[IMPERATOR Control Plane]
    C --> R[Expert Registry]
    C --> P[Policy and Approval Gate]
    C --> Q[Task Queue and Event Router]
    Q --> G[GitHub Engineer]
    Q --> S[Supabase Engineer]
    Q --> A[Claude Review Worker]
    Q --> B[Firebase Engineer]
    Q --> T[Stripe Engineer]
    Q --> H[Render Engineer]
    G --> E[Evidence and Test Results]
    S --> E
    A --> E
    B --> E
    T --> E
    H --> E
    E --> C
    P -->|Approved action only| X[Scoped Tool Adapter]
    X --> G
    X --> S
    X --> T
    X --> H
    C --> L[Append-only Audit Log]
```

## Control plane components

### 1. Request intake
- Accept a founder request and assign a unique task ID.
- Classify tenant/project: Dar, WASL, Global Real Estate AI, or shared infrastructure.
- Identify sensitivity, reversibility, cost, and required approvals.
- Convert vague requests into a measurable acceptance contract.

### 2. Expert registry
- Store expert ID, capability, supported tools, input/output schema, permissions, availability, cost class, and evidence requirements.
- Distinguish verified connectors from code-described integrations and proposed specialists.
- Do not infer that a mobile app is connected just because it is installed on the user's phone.

### 3. Task queue and router
- Use a versioned task contract.
- Route only to the specialist with the relevant capability.
- Apply bounded retries, idempotency, timeouts, and dead-letter handling.
- Do not allow agents to invoke unrelated tools or expand their own permissions.

### 4. Policy and approval gate
Classify actions:
- **Read-only:** inspect code, list projects, read logs, analyze files.
- **Isolated reversible:** create a documentation/code change on an approved development branch; run local tests.
- **Consequential:** select a cloud workspace, change permissions, apply migrations, modify secrets, deploy, publish, send messages, create paid resources, or change account settings.
- **High impact:** live payments, refunds, payouts, trading, identity/biometric processing, deletion, production database writes.

Consequential and high-impact actions require a clear user approval describing target, effect, environment, and cost where relevant.

### 5. Tool adapters
- GitHub adapter: branch/file operations and pull-request preparation.
- Supabase adapter: database inspection and, after approval, migrations/functions.
- Firebase adapter: auth, Firestore, App Check, functions, hosting.
- Stripe adapter: test/live account separation, checkout, webhooks, reconciliation.
- Render adapter: services, workers, cron, Postgres, deploys and logs.
- Anthropic adapter: narrow model-review calls using server-side secrets.
- Automation adapter: event subscriptions and schedules when a connected source is verified.

Each adapter must expose only its minimum required permissions.

### 6. Evidence and audit log
Record:
- task ID and project;
- requested action and approval;
- expert and tool used;
- source commit/file or resource ID;
- test output and timestamps;
- before/after state for approved mutations;
- error, rollback, and follow-up.

Never log secret values, access tokens, raw identity documents, biometric templates, or card data.

## Data-plane separation

### Dar
- Product domain: property listings, hosts, guests, trust checks, booking requests.
- Proposed authoritative backend: Supabase, pending project selection and integration.
- Keep identity verification separate from proof of ownership/authorization.
- Keep KYC and payment provider integrations behind server-side adapters.

### Global Real Estate AI
- Existing repository describes a Firebase-based architecture.
- Treat as a separate product/data plane until the founder decides whether it becomes part of Dar or remains a separate implementation.
- Avoid duplicate property, user, and payment records across Firebase and Supabase without a migration and ownership plan.

### WASL
- Central dashboard and financial brain prototypes.
- Paper-trading simulation must remain isolated from live exchanges and marketplace money.
- Do not share wallet balances or trading permissions with Dar.

## Recommended canonical decisions still required

1. Is Dar the product that will absorb Global Real Estate AI, or are they separate products?
2. Which database is authoritative for each product: Supabase or Firebase?
3. Which Render workspace should be inspected and whether it is development, staging, or production.
4. Which Stripe account belongs to which legal entity/product, and whether it remains test-only.
5. Which AI providers are actually connected and approved for task processing.
6. What are the data retention, residency, KYC, and human-review policies for each launch country.

## Non-goals

- No autonomous production deployment.
- No autonomous money movement or trading.
- No automated final identity or ownership decisions.
- No unrestricted agent-to-agent credential sharing.
- No automatic merging into `main`.
