# Dar Identity Verification — Biometric ID Card and Passport

**Status:** Product/security specification for isolated MVP  
**Live verification:** Disabled. Use synthetic test records only until explicit founder approval.

## Supported document types

- Biometric national identity card.
- Biometric passport.
- Additional country-specific identity documents only after a country-by-country review and provider support confirmation.

The user chooses the issuing country and document type. The interface must explain accepted documents for that country and must not assume that every document is supported everywhere.

## Verification flow

1. Explain purpose, data collected, provider, retention period, and available alternatives before capture.
2. Obtain any consent required by applicable law.
3. Capture the document using a specialist identity-verification provider's secure SDK or hosted flow.
4. Check document authenticity and validity using supported security features and provider checks.
5. Perform face match between the document portrait and a live selfie, where lawful and supported.
6. Perform liveness / presentation-attack checks to reduce photo, replay, and mask spoofing.
7. Route low-confidence, unsupported, or conflicting cases to manual review.
8. Return a clear result: pending, verified, rejected, expired, or manual_review.
9. Store the provider reference, result, timestamps, document type/country, and minimum necessary metadata—not raw document images or biometric templates in Dar's own database unless a documented legal and security assessment specifically approves it.
10. Allow correction, appeal, re-verification, and deletion/retention handling according to applicable law.

## Public profile display

A public listing may show only a minimal status such as **Identity checked** and the verification date if appropriate. Never display:
- ID/passport number;
- date of birth or full document details;
- document scans or selfie;
- biometric template or face-match score;
- home address from the identity document.

Identity verification does not prove property ownership or authority to rent. Keep separate checks for:
- identity of the person;
- ownership or authorization to list;
- property facts and availability.

## Security and legal requirements

- Use a provider with documented coverage for the user's country, document type, and intended use case.
- Confirm data-processing agreement, subprocessors, hosting locations, cross-border transfers, deletion, breach notification, audit evidence, and support for data-subject requests.
- Determine lawful basis and whether biometric data receives special-category or heightened protection under the applicable jurisdiction.
- Do not make biometric verification mandatory where a less intrusive lawful method is sufficient; provide a human/manual alternative where appropriate.
- Restrict access by role, encrypt data in transit and at rest, log every administrative access, and set retention/deletion schedules.
- Do not use identity data for advertising, profiling, or AI model training.
- Never promise that verification eliminates fraud or guarantees a user's safety.

## MVP acceptance criteria

- Synthetic demo flows exist for biometric ID card and biometric passport.
- Country and document support are explicit, not assumed.
- The UI explains why verification is requested and what data is processed.
- No real document or biometric data is collected in the prototype.
- Public pages show no sensitive identity details.
- Manual review and appeal states are represented.
- Live provider integration, production collection, and deployment require explicit founder approval.
