# WASL Booking API and Payment Readiness

Status: isolated development work only. No hosted database was modified, no deployment was made, and no payment provider or live merchant account is connected.

## Decisions

- The receiving merchant will be a legal entity outside Algeria.
- Incorporation country, registered name, business activity wording, beneficial owners, bank country, and tax residence remain unconfirmed.
- Keep payment-provider integration provider-neutral until the merchant country and funds flow are confirmed.
- Keep payment records separate from booking state. Never treat a browser redirect as proof of payment.
- Do not collect card data, CVV, passport scans, national IDs, or biometric templates in WASL's own database as part of checkout.

## Source-level corrections made in this branch

- The booking API verifies the bearer token with Supabase Auth.
- The API now creates a user-scoped Supabase client carrying the verified user's JWT for database calls. This allows database grants and RLS policies to apply instead of making normal booking routes with a service-role client.
- Booking ownership now uses `guest_id`, matching `supabase/migrations/001_wasl_core_schema.sql`.
- Booking retrieval selects `guest_id` and filters by the authenticated guest.
- `guest_count` is now required and validated against the core schema's 1–100 range.
- Task/event and debug endpoints remain disabled pending a separate ownership review.

These are source changes only. They have not been tested against a connected Supabase project or in end-to-end integration tests.

## Important database and product gaps

1. Supabase access currently returns no projects through the connected account. Do not create a paid project or reuse an unknown production project.
2. The core migration is still unexecuted. It must be tested in a disposable project and reviewed for RLS, grants, transition rules, booking overlap/concurrency, and owner verification gates.
3. The current UI inventory and prices are sample data. They must not be advertised as available listings.
4. The current booking API creates a request only; it does not check calendar availability, calculate a final price, reserve inventory, or charge a customer.
5. The migration has no payment, payout, refund, dispute, or ledger tables. No financial balances should be displayed until a reconciled ledger exists.
6. The legacy `supabase-schema.sql` and `server/test-flow.js` are historical/demo assets and must not be treated as the canonical live schema or used against production.

## Provider-neutral payment design (not implemented)

### Booking quote
- Resolve a published property and server-side availability.
- Calculate nights, currency, nightly rate, fees, taxes where applicable, platform commission, and owner net amount on the server.
- Store a versioned immutable quote snapshot in the booking.
- Prevent overlapping accepted/paid stays with a database-enforced concurrency strategy.

### Payment attempt
- Create a payment attempt tied to one booking and quote version.
- Use a server-generated idempotency key.
- Store provider, provider intent/session reference, amount in minor units, ISO currency, and lifecycle status.
- Use hosted checkout or provider tokenization; never store PAN or CVV.

### Webhooks and reconciliation
- Verify provider signatures against the raw request body.
- Deduplicate by unique provider event ID and protect against replay.
- Process events idempotently; a redirect or client callback cannot confirm payment.
- Reconcile provider settlement and payout reports with an append-only internal ledger.
- Handle payment failure, expiry, cancellation, partial/full refund, dispute, and chargeback as explicit states.

### Marketplace payouts
- Do not hold, split, or transmit customer funds until the selected provider confirms the exact platform country, connected-account countries, supported funds flow, payout currency, KYC requirements, and WASL business model.
- Determine whether WASL is an agent/marketplace collecting the full booking amount or only charges owners a subscription/commission. These are materially different compliance and payment designs.
- Record owner onboarding status and payout eligibility separately from property verification.

## Required tests before sandbox payment work

- Missing, malformed, expired, and valid JWT.
- Guest A cannot read or alter Guest B's booking.
- A guest cannot set another user's ID.
- An owner cannot change booking dates, guest, or property after creation.
- Invalid dates, guest counts, unpublished properties, and oversized notes are rejected.
- Concurrent overlapping booking requests cannot both be accepted.
- Duplicate webhook events do not duplicate ledger entries.
- Invalid signatures and replayed events are rejected.
- Refund and dispute transitions reconcile with the provider.

## Release gates

1. Confirm a dedicated non-production Supabase project controlled by the owner.
2. Apply and test migrations only in that disposable project.
3. Complete RLS/grant review and API integration tests.
4. Confirm company jurisdiction and payment flow with provider underwriting/compliance.
5. Implement provider sandbox and webhook tests.
6. Complete terms, privacy, cancellation/refund policy, merchant disclosures, tax/accounting and support details.
7. Obtain separate explicit approval for production deployment and live payments.

No production deploy, merge to `main`, paid-plan upgrade, live merchant onboarding, or real payment is authorized by this document.
