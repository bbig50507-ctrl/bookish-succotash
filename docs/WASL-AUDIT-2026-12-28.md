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
