# Dar Trust Passport — Signature Feature

**Status:** Prototype specification only  
**Target:** Isolated MVP branch `dar/isolated-mvp`  
**Production status:** Not deployed. No real identity documents, payments, or external verification calls.

## Product idea

Every property on Dar can carry a transparent **Dar Trust Passport**: a compact record showing what has actually been checked, by whom, when, and what remains unverified. The aim is to help renters make safer decisions and help legitimate owners earn trust faster.

This is not a guarantee that a property is safe, legally compliant, or available. Dar must never describe an unverified claim as verified.

## What the renter sees

A property page shows a passport panel with separate evidence labels:

- **Owner identity:** not submitted / review pending / verified / expired / rejected.
- **Authority to list:** ownership evidence or written authorization reviewed / pending / not provided.
- **Property details:** address and core listing fields checked / owner supplied / not checked.
- **Availability:** last confirmed by owner, with date; never presented as live unless connected to a reliable source.
- **Visit and booking protection:** the actual cancellation, refund, and support terms for that listing.

Each label opens a plain-language explanation of what was checked and its date. Never expose identity-document images or sensitive personal data to renters.

## Owner journey

1. Create a listing with ordinary details and photos.
2. Verify account contact channels.
3. Submit identity verification through an approved provider when enabled.
4. Provide ownership evidence or a documented mandate to list the property.
5. Dar staff or a qualified review workflow checks the evidence.
6. Publish only the claims that passed review; show pending or missing items honestly.
7. Re-check expired or materially changed evidence and keep an audit trail.

For the first demo, use clearly marked fictional sample data and a simulated review state. Do not collect real ID documents.

## Trust status model

Use independent statuses per evidence item:

`not_provided`, `pending`, `verified`, `rejected`, `expired`, `manual_review`.

Do not collapse these into a single opaque score. If a summary indicator is later introduced, it must be explainable, based on disclosed evidence, and must not imply a safety guarantee.

## Anti-fraud and user protection

- Never let an owner verify their own evidence.
- Record reviewer, timestamp, evidence type, decision, and reason code.
- Provide a correction and appeal path for rejected or disputed records.
- Flag duplicate photos/listings, unusual price changes, suspicious contact changes, and repeated reports for human review; flags are signals, not proof of fraud.
- Keep an abuse-report action visible on every listing.
- Do not publish a listing's exact address publicly unless the owner has explicitly chosen to do so and local rules permit it.
- Never request payment outside Dar while claiming it is protected by Dar.
- Do not promise escrow, refunds, or identity verification until the relevant providers, contracts, and legal requirements are in place.

## Privacy and security

- Prefer a specialist KYC provider; Dar should store provider reference, outcome, timestamps, and minimum necessary metadata rather than raw ID images.
- Define lawful basis, consent where required, retention/deletion periods, access controls, encryption, breach handling, and data-subject request workflows before live verification.
- Restrict evidence access by role and log every access.
- Keep identity evidence separate from public listing data.
- Complete a privacy and security review before enabling real users.

## MVP acceptance criteria

- A demo listing can display all passport states using synthetic data.
- A renter can distinguish verified, pending, expired, and owner-supplied claims.
- No raw identity document is rendered in the public listing.
- Every verification decision has a reviewer, timestamp, and reason.
- A rejected item can be marked for appeal.
- The interface clearly states that the passport is evidence transparency, not a guarantee.
- No live KYC, payment, payout, production deployment, or production data migration occurs without explicit founder approval.

## Suggested rollout

1. **Prototype:** UI and synthetic records only.
2. **Closed sandbox:** provider test environment and test identities only, after provider and jurisdiction review.
3. **Limited pilot:** real verification only after legal, privacy, security, support, and vendor approval.
4. **Scale:** add countries one by one with country-specific requirements.

## Success measures

- Share of listings with owner identity and listing authority reviewed.
- Renter enquiry-to-viewing conversion for listings with transparent evidence.
- Reported fraud incidents per 1,000 enquiries.
- Median review time and appeal reversal rate.
- Owner completion rate and cost per verified listing.

The product must optimize for **trust that can be explained**, not a badge that can be bought.
