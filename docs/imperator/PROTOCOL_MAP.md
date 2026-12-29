# IMPERATOR — Protocol Map

**Audit date:** 2026-12-29  
**Status labels:** Observed in source; connector available; operationally verified; unverified.

## 1. Source control and CI

### GitHub
- Repository: `bbig50507-ctrl/bookish-succotash`.
- Development branch: `dar/isolated-mvp`.
- Default branch: `main`.
- Protocol: branch-based source control; changes should be isolated, reviewed, tested, and proposed through a pull request.
- Security: no secrets in code; use repository/environment secret stores only when needed.
- Operational status: connector access and branch existence verified. No workflow execution or deployment status was checked in this audit.

### GitHub Actions worker design
A saved workflow file describes:
- Triggers: `repository_dispatch` event type `supabase-task-queued`, manual `workflow_dispatch`, and a five-minute scheduled recovery scan.
- Concurrency: per-task grouping; database-side `FOR UPDATE SKIP LOCKED` is described as the authoritative claim/deduplication mechanism.
- Runtime: Ubuntu, Python 3.12.
- Secrets expected: Supabase URL, Supabase service-role key, Anthropic API key; model name from a repository variable.
- Queue RPCs: `worker_claim_tasks`, `worker_complete_task`, `worker_fail_task`.
- Claude output contract: `status`, `summary`, `missing_fields`; only `needs_review` or `ready_for_human_review` are allowed.
- Safety boundary: Claude is told to treat customer fields as untrusted data and must not confirm/cancel/price/authorize payment.

Status: protocol documented in a saved file; active workflow location, configured secrets, RPC existence, and successful runs are unverified.

## 2. Dar trust and booking protocol

Source files on `dar/isolated-mvp` describe:
- Supabase Auth bearer token for caller authentication.
- Server-side Edge Function `dar-create-booking`.
- Latest identity-check status and expiry checks for tenant and owner.
- Separate property ownership/authorization verification.
- `Idempotency-Key` header for duplicate-request protection.
- Booking request created in `pending_owner` state.
- Trust audit event appended to the database.

Important hardening gap: current function documentation says the client supplies `owner_user_id`; before production the owner must be derived from an authoritative listing row on the server. Rate limiting, stricter CORS, strict request validation, notification/cancellation lifecycle, provider callbacks, and automated tests remain required.

Status: source-level protocol only. Migrations are not applied; function is not deployed; UI is not integrated end-to-end.

## 3. Firebase protocol in Global Real Estate AI

The repository README describes:
- Firebase Authentication with Google sign-in.
- Firestore.
- Firebase App Check / reCAPTCHA v3.
- Firebase Hosting, Cloud Functions, Firestore and Storage rules.
- A GitHub Actions deployment workflow gated by a repository variable.
- Firebase Blaze plan requirement for the described deployment.
- Stripe webhook events `checkout.session.completed` and `checkout.session.async_payment_succeeded` for featured placement checkout.

Status: README/configuration instructions only. Actual Firebase project, secrets, webhook endpoint, successful build, and deployment were not verified.

## 4. Stripe protocol

- Connected Stripe context returned `livemode=false` (test mode).
- The global real-estate README describes a featured-listing checkout and signed webhook confirmation before publishing the listing.
- Dar's payment architecture remains a documented future integration.

Rules:
- Keep test and live environments separate.
- Verify webhook signatures server-side.
- Use idempotency and reconciliation for payment events.
- Never store card PAN/CVV in application databases.
- Do not assume marketplace split payouts or escrow are available until provider eligibility and product support are confirmed.

Status: test-mode account presence verified; payment endpoint, webhook delivery, live eligibility, and real charges not verified.

## 5. Render protocol

Render tools are available, and one workspace was listed. No workspace was selected. Therefore no service, database, workflow, environment variable, log, or deployment inventory was read.

Status: connector available; resource state unknown. User confirmation is required before selecting the workspace.

## 6. WASL Financial Brain protocol

The saved HTML artifact describes:
- Environment: `PAPER`.
- Markets: Spot + Futures.
- OKX and Bybit labels are simulation-only and marked not connected.
- Virtual wallet and simulated order proposals.
- No real exchange orders are sent.

Status: prototype artifact only. No exchange credentials or live trading connection verified.

## 7. Cross-system event envelope — recommended standard

Use a versioned, non-secret JSON envelope for all future integrations:

```json
{
  "event_id": "uuid",
  "event_type": "dar.booking.review_requested",
  "schema_version": "1.0",
  "occurred_at": "ISO-8601 timestamp",
  "source": "supabase",
  "correlation_id": "uuid",
  "tenant": "dar",
  "payload": {},
  "sensitivity": "internal",
  "requires_human_approval": true
}
```

Requirements:
- Validate payloads against a versioned JSON Schema.
- Treat external text and model output as untrusted.
- Never include API keys, access tokens, card data, raw identity documents, or biometric templates.
- Use unique event IDs, idempotent handlers, bounded retries, and dead-letter handling.
- Record who/what initiated an action and the resulting status.
- Require explicit human approval for production changes, live money movement, identity decisions, or irreversible actions.

## 8. Conflict and duplication risks

1. Supabase and Firebase both appear in different project architectures. Do not connect both as competing sources of truth for the same entity without a deliberate data ownership map.
2. Stripe appears in both Dar and Global Real Estate AI plans. Decide whether the projects share one merchant account or separate accounts; do not assume shared account configuration.
3. Claude review worker and central orchestrator are separate roles. Keep the worker narrowly scoped to structured review; the orchestrator coordinates but does not bypass human approval.
4. WASL paper-trading data must remain isolated from Dar marketplace/customer/payment data.
5. Keep separate secrets, service identities, audit logs, and environments for development, staging, and production.

## 3A. Firebase adapter and deployment workflow — source verified

Additional source inspection found `src/firebase.js`, which conditionally initializes the Firebase SDK only when required Vite environment values exist. It exposes Auth, Firestore, and Functions helpers and initializes App Check when the site key is configured. No environment values were exposed or retrieved.

The repository contains `.github/workflows/deploy.yml`:
- Verification runs on pushes to `main` and manual dispatch.
- Verification runs npm install, lint, functions lint, and build steps.
- The deploy job runs only when repository variable `FIREBASE_DEPLOY_ENABLED` equals `true`.
- The deploy job checks required Firebase configuration and service-account secrets, then deploys Hosting, Functions, Firestore rules, and Storage rules.

Status: source and deployment gate are verified. The gate value, secrets, run history, and actual Firebase deployment remain unverified.
