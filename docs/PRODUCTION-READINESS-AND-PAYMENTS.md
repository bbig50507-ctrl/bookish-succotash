# WASL Production Readiness and Real-Payments Plan

Status: planning only. This document does not enable live payments, create provider accounts, or authorize charges.

## Legal-entity decision

- Owner decision: the payment-receiving entity will be an international company outside Algeria.
- The incorporation country, legal name, business registration, beneficial owners, and bank account country are not yet specified or verified. Therefore no payment provider has been selected and no live merchant onboarding has started.

## Release policy

- Keep all work on `integration/wasl-dar-unified-platform` until reviewed.
- Do not merge to `main`, deploy publicly, change production data, upgrade paid plans, or run live transactions without a separate explicit approval.
- Use provider sandbox/test mode first. Live mode requires a completed security review, legal/business eligibility checks, and an owner-approved launch checklist.

## Current blockers observed in this branch

1. `public/app.js` contains sample listings, sample prices, and a displayed `USDT` denomination. These are not real inventory or a verified settlement currency.
2. `public/supabase-config.js` is not configured; the README correctly states that real authentication and bookings are unavailable.
3. `server/index.js` trusts a client-supplied `user_id` and has a hard-coded fallback identity on booking creation.
4. The server uses a Supabase service-role key but does not validate the caller's Supabase access token before privileged operations.
5. Booking lookup, task/event lookup, and `/api/debug/tasks` do not enforce ownership/authorization.
6. There is no verified payment provider, merchant account, webhook endpoint, payment reconciliation process, or refund/dispute workflow.
7. Supabase project access is not currently available through the connected account, and the free-project quota previously prevented creating a dedicated WASL project. Do not point this branch at an unknown production project.

## Target payment architecture

- Browser: collect only checkout intent and redirect/tokenized provider UI; never receive or store card numbers, CVV, provider secret keys, or service-role keys.
- API: authenticate every request using a verified Supabase JWT; derive the user ID from the verified token, never from request JSON.
- Booking: create a pending booking with server-calculated amount, currency, inventory/availability validation, and an immutable price snapshot.
- Payment: create a provider payment session/intent on the server with a unique idempotency key. Keep payment state separate from booking state.
- Webhooks: verify provider signatures, reject replay/invalid events, process idempotently, and reconcile provider event IDs before changing booking status.
- Fulfilment: confirm a booking only after a verified successful payment event and a final availability check. Handle expired, failed, cancelled, refunded, and disputed states explicitly.
- Refunds: require authenticated owner/admin authorization, record reason and actor, and reconcile the provider result.
- Audit: record state transitions, actor, timestamps, provider references, and safe diagnostic metadata. Never log secrets or full payment credentials.

## Required data model (to be designed and tested in an isolated database)

- `bookings`: owner/guest references, listing reference, date range, guest count, status, currency, amount in minor units, immutable price snapshot.
- `payment_attempts`: booking reference, provider, provider session/intent reference, amount, currency, status, idempotency key, timestamps.
- `payment_events`: provider event ID (unique), event type, signature verification result, processing status, received/processed timestamps.
- `refunds`: payment reference, amount, currency, reason, status, provider refund reference, actor.
- Apply least-privilege grants and RLS to every exposed table. Use private schemas for internal payment records where appropriate. Do not expose provider secrets to clients.

## Release gates

### Gate A — identity and authorization
- Implement JWT verification on every protected API route.
- Remove client-controlled `user_id` and the hard-coded fallback.
- Enforce booking/task ownership and admin roles server-side.
- Remove or protect debug routes; return generic client errors and keep detailed errors server-side.
- Add request validation, rate limits, strict CORS allowlist, and security headers.

### Gate B — database
- Select a dedicated development/test Supabase project controlled by the owner.
- Review schema and migrations before applying anything.
- Enable RLS on every exposed table and write ownership-aware policies.
- Run Supabase security/performance/health checks and automated authorization tests.

### Gate C — payment provider and compliance
- Select a provider only after confirming merchant onboarding eligibility for the actual legal entity and operating country.
- Verify supported countries, settlement currencies, payout bank requirements, fees, chargebacks, refunds, prohibited-business rules, and tax/invoicing obligations.
- Use hosted checkout/tokenization to minimize PCI scope.
- Store provider credentials only in the server's secret manager/environment; rotate if exposed.
- Complete sandbox success/failure/cancel/refund/webhook/replay/idempotency tests.

### Gate D — launch
- Publish clear terms, privacy notice, cancellation/refund policy, support contact, and merchant identity.
- Run end-to-end tests and a backup/restore drill.
- Obtain owner approval for the exact provider, legal entity, currency, live environment, and first live transaction.
- Enable live mode only after all gates pass.

## Work completed in the isolated branch

- `server/index.js` now requires a Supabase Auth bearer token for booking create/read routes and verifies it with `auth.getUser(token)`.
- Booking creation derives `user_id` from the verified user; client-supplied IDs and the hard-coded demo identity are no longer used.
- Booking reads are scoped to the authenticated user's own `user_id`.
- Unreviewed task-event and debug-task routes are disabled rather than exposing records without an ownership model.
- Added a strict configured CORS origin allowlist, a JSON body size limit, basic security headers, and generic client-facing server errors.
- These code changes have not yet been run against a real Supabase schema or exercised by automated integration tests. They are a security improvement, not a production certification.

## Immediate next work

1. Keep the PWA and UI in preview only.
2. Obtain access to the intended non-production Supabase project; inspect the actual `bookings` schema, RLS, grants, and policies. Confirm the schema matches the fields used by the API.
3. Add automated tests for missing/invalid JWT, user A reading user B's booking, invalid date ranges, and booking creation.
4. Confirm the incorporation country, registered legal name, business type, beneficial owners, and receiving bank country before selecting a provider.
5. Implement a provider-neutral payment interface and sandbox adapter only after merchant eligibility and database design are verified.
