# Dar Marketplace Revenue, Payments & Verification Plan

Branch: dar/isolated-mvp
Status: planning only; no live provider accounts, credentials, payments, or production changes.

## Commercial priorities
1. Owner subscriptions: monthly tiers for property inventory, inquiry management, analytics, and AI assistance.
2. Booking commission: charged only on successfully completed/confirmed bookings according to transparent cancellation/refund rules.
3. Featured listings: optional paid promotion with clear labeling.
4. Agency plans: multi-property seats, team access, and reporting.
5. Optional owner onboarding/verification services where lawful and operationally justified.

Start with owner value and willingness-to-pay validation. Do not assume revenue until owners test and pay.

## Account and trust model
- Guest account: email/phone verification; browse without uploading identity documents.
- Booking-ready guest: identity verification when risk, payment provider rules, or applicable law require it; accept supported national ID or passport.
- Property owner: identity verification plus evidence of ownership or authority to rent the property.
- Agency: representative identity plus business registration/authorization.
- Verification states: unverified, pending, verified, rejected, expired, manual_review.
- Store provider reference, verification status, timestamps, and minimal required attributes. Avoid storing raw ID/passport images in Dar unless a documented legal necessity, security design, retention schedule, and explicit approval exist.
- Provide privacy notice, consent, access controls, deletion/retention rules, and an appeal/manual-review path. Verify Algerian and destination-market privacy obligations before launch.

## Payments architecture
- Create a provider-neutral payment adapter; do not hardwire the app to one gateway.
- Separate payment intent, authorization/capture, refund, dispute, payout, and platform commission records.
- Confirm payment only from authenticated provider webhooks/server-side verification; never trust the browser return URL.
- Use idempotency keys, signed webhook verification, reconciliation, audit logs, and refund handling.
- Never store card numbers or CVVs; use provider-hosted checkout/tokenization.
- Marketplace split payments and seller payouts require a provider that explicitly supports the platform's countries, property-rental use case, KYC, and connected-account/payout model. Do not promise escrow or automatic split payouts until contracted and tested.
- No real payments in MVP: use provider sandbox/test mode and synthetic transactions only.

## Provider research to validate before selection
- Algeria domestic card rails: evaluate locally contracted providers supporting CIB and Edahabia (for example Chargily Pay, Slick-Pay, SATIM/bank integrations), subject to merchant eligibility and contract.
- International cards and wallets: evaluate PayPal/Payoneer and marketplace-capable providers against actual Algerian entity eligibility, supported currencies, settlement, refunds, disputes, and payouts. Availability of ordinary business payments does not prove marketplace split-payout support.
- Stripe does not directly onboard Algerian-incorporated businesses according to current country availability information. Do not route around this with false addresses or borrowed accounts.
- Identity verification: compare Shufti, ComplyCube, Smile ID, and other providers for Algerian national ID/passport coverage, face match/liveness, pricing, data residency, retention, and DPA terms. Coverage claims require a live test and written provider confirmation.

## Release gates
1. Demo: mocked checkout and mocked verification only.
2. Private pilot: provider sandbox, synthetic accounts, test webhooks, no real funds.
3. Legal/merchant readiness: company and bank eligibility confirmed; contracts and KYC approved; privacy/terms/refund/cancellation policies reviewed.
4. Limited live pilot: only after explicit owner approval, with low limits, monitoring, support and rollback.
5. Public launch: only after reconciliation, fraud, refunds, dispute handling, owner payouts, tenant isolation, security and compliance tests pass.

## Decisions still required
- Legal merchant country and entity type.
- Initial launch market (Algeria first or another market first).
- Whether Dar collects the full booking amount or only a deposit/service fee.
- Whether owners receive direct payment or Dar pays out through an approved marketplace provider.
- Currency, commission rate, cancellation/refund policy, and the spending currency/unit for the previously stated budget of 50.
