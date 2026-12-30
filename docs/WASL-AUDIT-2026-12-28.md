# WASL / DAR — Verified Repository Audit
Date: 2026-12-28
Scope: GitHub repository source review and Render workspace inventory.
Repository: bbig50507-ctrl/bookish-succotash
Branch: integration/wasl-dar-unified-platform

## Verified environment state
- The integration branch exists and is 13 commits ahead of `main`, 0 behind at audit time.
- The branch contains the WASL agent core, unit tests, a core schema migration, and safe-development workflows.
- Render workspace `My Workspace` is accessible, but inventory returned zero services, zero Postgres instances, and zero projects.
- No Supabase connector/tool is available in this session. The hosted Supabase project, live schema, policies, secrets, and data were not inspected.
- Browser Supabase configuration in `public/supabase-config.js` has empty URL and anon key.
- No deployment, database write, migration, merge, payment, or production change was performed.

## Confirmed source-level risks
1. `server/index.js` initializes a Supabase client with the service-role key for request routes.
2. `POST /api/bookings` trusts a client-supplied `user_id` or falls back to a hard-coded UUID; it does not derive identity from a verified access token.
3. Booking detail, task event, and debug task routes use the elevated client without visible caller authentication or owner/role checks.
4. `JsonFileAgentStore` is a single-process prototype and is not a transactional multi-worker store.
5. Agent approvals are not bound to a resource/parameter/diff hash and are reusable; `authorizeAction` does not consume an approval or bind it to an execution target.
6. The core schema migration is explicitly a draft for a disposable database. It has not been applied or tested against a live Supabase project.
7. The legacy `supabase-schema.sql` must not be applied as-is; repository documentation flags a malformed prefix and the legacy schema does not match the canonical properties/bookings model.

## Required remediation sequence (isolated branch only)
1. Add server-side authentication middleware that verifies Supabase JWTs; remove all client-supplied identity fallbacks.
2. Use user-scoped database clients for user routes; keep service-role access in narrowly scoped server-only worker code.
3. Enforce owner/guest authorization on every booking, task, event, and debug route; disable or protect debug endpoints.
4. Redesign approvals as one-time capabilities bound to action, target resource, canonical parameters/diff hash, expiry, authenticated approver, and task; enforce at the final execution boundary.
5. Replace JSON persistence for shared orchestration with a transactional Postgres adapter, leases, idempotency keys, concurrency controls, and crash recovery.
6. Add disposable-database integration tests for RLS, cross-user access, owner access, booking overlap/races, immutable booking fields, and invalid state transitions.
7. Review all workflow triggers and permissions; keep CI read-only and verify no preview or production deployment can be triggered by this work.
8. Only after the above, configure a dedicated disposable Supabase project and non-production Render service with least-privilege credentials.

## Explicit safety boundary
No production connection, data read/write, migration, secret change, permission change, deployment, publication, merge to `main`, or real payment is authorized by this audit. Any such action requires separate explicit approval after showing its exact target and side effects.


## Supabase changelog review (user-provided, 2026-12-28)

### Adopt now
- Keep the current Node.js API; do not add ASP.NET Core packages unless the backend is deliberately migrated to .NET.
- Verify Supabase access tokens server-side using the supported Auth verification flow; derive user identity only from the verified token, never request-body `user_id`.
- For user-scoped database operations, forward the verified user's JWT through a user-scoped Supabase client so Postgres RLS applies. Keep service-role access isolated to trusted server-side jobs with explicit authorization.
- Add regression tests proving cross-user reads/writes are denied by RLS and ownership checks.
- Use scoped access tokens for management/integration credentials, restricted to required projects and permissions; store secrets server-side only.

### Adopt with conditions
- Realtime Replay (72-hour retention, up to 100 replayed messages per joining client) may help recover transient UI/event updates, but it is not a durable job queue, audit log, or source of truth. Persist critical task state and events in Postgres.
- Storage object versioning/lifecycle policies are alpha per supplied changelog; evaluate on a disposable bucket before relying on them for recovery.
- Supabase.Typegen is relevant only if a C#/.NET service is introduced; it is not a replacement for type generation in the current Node.js stack.
- Review the `http` extension schema placement and pg_net grants before any extension migration or upgrade. Do not assume existing installations are changed identically to new installations.
- Replace deprecated per-project Auth/PostgREST Metrics API scraping before the stated early-2027 to 2027-03-01 removal window; validate the exact project endpoint and current replacement before implementation.
- Ensure any custom Storage signed URL token includes a valid expiration claim.

### Tooling and release safety
- Pin the Supabase CLI major version in CI and validate CLI v3 behavior locally; hosted changes must remain explicitly gated and confirmed.
- Do not adopt the Terraform provider beta for production infrastructure management without a separate risk review.
- Review GitHub fork/PR preview protections and workflow permissions; do not expose secrets to untrusted fork workflows.

### Scope note
This section is an architecture decision based on the changelog text supplied in the conversation. No Supabase project was connected, no hosted configuration was changed, and no migration/deployment was run.


## Follow-up source verification (2026-12-28)

- Connected Supabase project listing returned an empty project list; no hosted schema or policies were inspected.
- The canonical core migration uses `bookings.guest_id`, not `bookings.user_id`. The booking API was aligned to `guest_id` to remove that source-level schema mismatch.
- The booking API now verifies the bearer token with Supabase Auth, then uses a publishable-key client carrying the user's JWT for booking reads/writes. This makes the request subject to database grants and RLS instead of using the service-role client for normal booking routes.
- Booking creation now requires `guest_count` and validates it against the core schema range.
- A provider-neutral payment readiness document was added at `docs/BOOKING-API-AND-PAYMENTS-READINESS.md`.
- These source changes have not been tested against a connected database or through end-to-end tests. The migration remains unexecuted and no live payment integration exists.
- The historical `supabase-schema.sql`, `server/test-flow.js`, and `server/monitor.js` still need a separate compatibility review before they are used; do not run them against production.
- No merge, deployment, database migration, paid upgrade, merchant onboarding, or live transaction was performed.

- Latest GitHub status inspection for the audit commit returned two Vercel status contexts in `pending` state and no GitHub Actions workflow runs. This is not evidence of a successful build or a production release; inspect the Vercel project/environment before treating any preview as available.
