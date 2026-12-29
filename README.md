# Dar — منصة العقارات والحجوزات

Dar is being developed as a global property marketplace and booking platform. The current branch contains an Arabic-first front-end prototype and the first draft of the trust, identity, and booking workflow.

## Start here

**[Open the ordered Dar System Map](docs/DAR_SYSTEM_MAP.md)**

The system map links every key project file in build order and explains how the UI, Supabase Auth, Edge Functions, and database are intended to work together.

## Current development status

- Front-end prototype: `public/app.js`, `public/styles.css`
- Supabase browser configuration placeholder: `public/supabase-config.js`
- Agent task contract: `agent/task.schema.json`
- Trust Passport and biometric identity specifications: `docs/DAR_TRUST_PASSPORT.md`, `docs/DAR_BIOMETRIC_ID_VERIFICATION.md`
- Draft database migrations: `supabase/migrations/`
- Booking gate Edge Function: `supabase/functions/dar-create-booking/index.ts`
- Trust Engine behavior and test matrix: `docs/DAR_TRUST_ENGINE.md`

## Important: prototype, not production

The UI is not yet connected end-to-end to the booking Edge Function. Database migrations have not been applied to a Supabase project, and the Edge Function has not been deployed or execution-tested. Identity-provider integration and real payments are not enabled.

Use synthetic test data only. Never commit Supabase secrets or expose the service-role key in browser code. Do not collect real identity documents or biometric data at this stage.

## Safe development boundary

All current work is on the isolated `dar/isolated-mvp` branch. Keep `main` and production untouched. Applying migrations, deploying functions, enabling a real KYC provider, processing payments, or publishing the product requires explicit founder approval.
