# Dar — System Map and File Order

**Branch:** `dar/isolated-mvp`  
**Purpose:** One ordered index for the Dar MVP architecture and its source files.  
**Current state:** Front-end prototype + documented trust workflow + draft database migrations + one booking Edge Function. This is not yet a fully integrated or deployed production system.

## 1. Read and build in this order

### A. Product and agent foundation
1. [AI kickoff and project scope](DAR_AI_KICKOFF.md)
2. [Agent task contract/schema](../agent/task.schema.json)

### B. Trust, identity, commercial rules
3. [Trust Passport — property trust record](DAR_TRUST_PASSPORT.md)
4. [Biometric identity verification requirements](DAR_BIOMETRIC_ID_VERIFICATION.md)
5. [Revenue, payments, and verification architecture](REVENUE_PAYMENTS_VERIFICATION.md)

### C. Database — apply in filename order, only after local review
6. [Trust workflow tables and RLS](../supabase/migrations/202612290001_dar_trust_workflow.sql)
7. [Booking idempotency constraint](../supabase/migrations/202612290002_dar_booking_idempotency.sql)

### D. Server-side workflow
8. [Create booking Edge Function](../supabase/functions/dar-create-booking/index.ts)
9. [Trust Engine behavior and manual test matrix](DAR_TRUST_ENGINE.md)

### E. Current user interface
10. [Application JavaScript](../public/app.js)
11. [Application styles](../public/styles.css)
12. [Supabase browser configuration placeholder](../public/supabase-config.js)

## 2. Runtime flow

```text
Browser UI
  └─ Supabase Auth session
       └─ dar-create-booking Edge Function
            ├─ validate caller token
            ├─ validate latest tenant identity result
            ├─ validate latest owner identity result
            ├─ validate ownership/authorization for this listing
            ├─ create one idempotent booking request
            └─ append trust audit event
                 └─ Supabase Postgres + RLS
```

## 3. Critical integration gaps before end-to-end testing

- The existing `public/app.js` is still a static/demo interface; it does not yet call `dar-create-booking`.
- The current listing model is demo/static. The booking function currently receives a listing ID and owner ID; before production, it must derive the owner from the authoritative listings table on the server and must not trust a client-supplied owner ID.
- No identity-provider webhook or trusted reviewer workflow has been implemented yet. Until then, verification rows must be synthetic test fixtures only.
- No production KYC provider, payment provider, real payment collection, or payout flow is enabled.
- The migrations and Edge Function are source files only. They have not been applied or deployed to Supabase.
- The Edge Function currently needs hardening before public use: rate limiting/abuse controls, stricter CORS allowlist, request schema validation, notification/cancellation lifecycle, and automated tests.
- Never expose `SUPABASE_SERVICE_ROLE_KEY` in browser code or commit it to GitHub.
- Never store raw ID/passport scans, selfies, face templates, or document numbers in these workflow tables.

## 4. Safe development sequence

1. Review this map and the source files.
2. Build a real listings table and server-side listing ownership lookup.
3. Add local Supabase configuration and synthetic seed fixtures.
4. Add automated tests for each pass/fail case in [Trust Engine test matrix](DAR_TRUST_ENGINE.md).
5. Connect the UI to Auth and the booking Edge Function.
6. Add a trusted, authenticated admin review workflow and provider webhook signature verification.
7. Perform a security review and privacy/legal assessment for each launch country.
8. Only after explicit founder approval: apply migrations to the selected Supabase project, deploy functions, connect a real KYC provider, and later configure payments.

## 5. Non-goals for this MVP stage

No live identity collection, no real money movement, no escrow claims, no production deployment, and no changes to `main` without explicit approval.
