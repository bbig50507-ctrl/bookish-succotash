# WASL Stripe Connect — Integration Design (Draft)

Status: design-only; no Stripe account is connected, no API keys are configured, and no payment operation is enabled.

## Purpose

Evaluate Stripe Connect for the WASL / DAR accommodation marketplace without committing to a funds-flow model before the merchant jurisdiction, seller relationship, and operational responsibilities are confirmed.

## Current recommendation

Do not implement or activate Direct Charges yet. Keep the integration provider-neutral and treat Direct Charges as a candidate only.

Direct Charges may fit when each property owner is the direct seller/service provider, each owner has an eligible connected Stripe account with the required dashboard access, and the platform is entitled to collect an application fee. In this model, the PaymentIntent/Charge belongs to the connected account. Platform reporting and reconciliation must query the connected account context (for example, the Stripe-Account header); platform-level transaction visibility is therefore more limited.

Do not assume this is the correct model merely because the Stripe guide demonstrates it. WASL must first decide whether it acts only as a software/intermediation provider or whether it contracts with guests as the marketplace/merchant and controls collection and payouts.

## Candidate models

| Model | Charge context | Potential fit | Main design consequence |
|---|---|---|---|
| Direct Charges | Connected owner account | Owner is seller and has eligible Stripe account | Payment objects and much transaction visibility live on the connected account; platform fee is collected separately as an application fee. |
| Destination Charges | Platform account, funds routed to connected account | Platform manages the guest checkout and routes proceeds | Platform has a more central view of the charge; platform-side payment and dispute responsibilities must be assessed. |
| Separate Charges and Transfers | Platform charge, later transfer(s) | Split settlement or delayed allocation is genuinely required | Requires robust transfer orchestration, reconciliation, idempotency, and sufficient operational controls. |

No model is selected by this document.

## Questions that block provider implementation

1. Country of incorporation and registered legal entity for WASL.
2. Countries where property owners' connected accounts will be established.
3. Contracting seller: property owner or WASL.
4. Funds flow: does WASL collect the full guest amount, or does the owner charge the guest directly?
5. Who is contractually responsible for cancellations, refunds, disputes, chargebacks, taxes, and customer support?
6. Supported presentment and settlement currencies, and whether cross-border payouts are required.
7. Whether every owner can maintain an eligible Stripe account with the dashboard access required by the chosen charge type.

## Safe implementation sequence

1. Confirm the legal entity, supported countries, seller relationship, and funds flow.
2. Confirm Stripe Connect availability and underwriting requirements for the exact countries and business model.
3. Define a server-side booking quote with immutable amount/currency/commission snapshots.
4. Add payment-attempt records separate from booking state; use integer minor units and ISO currency codes.
5. Implement a provider adapter and sandbox-only checkout session creation on the server.
6. Verify webhook signatures against the raw request body; deduplicate event IDs and process events idempotently.
7. Reconcile charges, application fees, refunds, disputes, transfers, and payouts into an append-only ledger.
8. Test negative cases, duplicate events, replay attempts, cross-account access, refunds, and booking concurrency in disposable environments.
9. Obtain separate approval before live merchant onboarding, production secrets, deployment, or real payments.

## Security requirements

- Never place Stripe secret keys in browser code, mobile apps, source control, or client-visible configuration.
- Keep test and live credentials separate; store secrets only in server-side environment/secret storage.
- Never accept price, currency, connected-account ID, application-fee amount, or payment status as trusted client input. Resolve them from trusted server-side records and authorization checks.
- Treat a browser redirect as navigation only, never as proof that payment succeeded.
- Verify webhook signatures using the exact raw request body before parsing or processing events.
- Use idempotency keys for payment creation and unique provider event IDs for webhook deduplication.
- Do not store card numbers, CVV, passport scans, national IDs, or biometric templates in WASL.
- Do not display a financial balance until it is backed by a reconciled ledger and clearly distinguished from provider pending/available balances.

## Current repository readiness

- Booking API creates a pending booking request only; it does not calculate a final quote, reserve availability, or charge a guest.
- The current core migration has no payment-attempt, fee, refund, dispute, transfer, payout, or ledger tables.
- The booking API and migration have not been integration-tested against a connected disposable Supabase project.
- No Stripe SDK, account onboarding, checkout endpoint, webhook endpoint, or live/test credential is configured by this design document.

## Release boundary

This is a documentation-only design decision record. It does not authorize a Supabase migration, Stripe account connection, merchant onboarding, secret creation, deployment, merge to main, or any real payment. Each such action requires separate explicit approval after the exact target and side effects are presented.
