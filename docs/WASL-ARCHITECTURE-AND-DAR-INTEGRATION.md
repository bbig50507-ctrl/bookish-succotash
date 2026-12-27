# WASL — Unified Platform Architecture and Dar Integration

## Approved strategic decisions
- Parent identity: WASL (وصل).
- Ambition: both a global technology company and an execution-capable AI agent, alongside a portfolio of products and services.
- Architecture: hybrid — shared platform capabilities with independently deployable product boundaries.
- First product integrated here: DAR, the global accommodation/property discovery and booking product.

## Product and platform boundaries
- WASL Core: identity, authorization, audit trail, configuration, observability, connector registry, shared API conventions.
- WASL AI: planning, task orchestration, isolated execution, test/report generation, and approval requests. It is not allowed to bypass product authorization.
- WASL Cloud: shared infrastructure patterns, data governance, secrets policy, and integration adapters.
- DAR: property discovery, owner onboarding, listing lifecycle, booking requests, and later monetization.
- Future products remain independently versioned and must consume shared capabilities through documented interfaces.

## Integration strategy
1. Keep the existing Dar static frontend as the baseline; do not replace it with the older prototype branch wholesale.
2. Keep the existing booking/task schema as a legacy baseline while a canonical properties + bookings model is designed and tested.
3. Treat the listings + booking_requests schema from the old prototype as a reference only; it is not compatible with the current frontend's bookings inserts.
4. Treat the listing-fees migration as a proposal only. It introduces properties, listing_orders, payments, and listing_entitlements, but no complete transactional order/payment workflow exists yet.
5. Add the agent core only as an isolated library with unit tests. Do not connect it to API routes, Supabase credentials, GitHub merge/deploy actions, or payment execution.
6. Require all schema changes to be versioned migrations and tested against a disposable local/staging database before any remote application.

## Security blockers found in current code review
- server/index.js creates a Supabase client with the service-role key for API routes.
- POST /api/bookings accepts user_id from the request body or a hard-coded fallback instead of deriving identity from a verified access token.
- Booking detail, task event, and debug task endpoints query with elevated privileges without visible ownership/role enforcement.
- public/supabase-config.js has empty URL and anon key; the browser integration is not configured.
- supabase-schema.sql contains a malformed URL/text prefix before the SQL comment and must not be applied as-is.
- The scheduled Supabase worker workflow on main has access to Supabase and Anthropic secrets and can mutate task records through worker RPCs. This branch does not change or disable that existing workflow.

These are repository source-review findings, not a live penetration test. Hosted Supabase state, secrets, production logs, and actual deployed settings were not inspected.

## Non-negotiable safety boundary
- No deployment, release, publication, production database connection/write/migration, live payment, secret rotation, permission change, or merge to main from this branch.
- CI may run read-only checks and isolated unit tests.
- Any future sensitive action requires separate explicit owner approval after showing the exact target, diff, parameters, and expected side effects.

## Next engineering sequence
1. Define the canonical global properties and bookings model, including currency/minor units, lifecycle states, host/guest roles, and backward-compatibility mapping.
2. Design migrations and RLS policies; add tests for cross-user access, host ownership, booking overlap, date validation, and listing publication.
3. Replace elevated API access with verified user authentication and user-scoped database access; reserve service-role access for narrowly scoped server-only workers.
4. Add API integration tests with fake credentials and a disposable database.
5. Connect the agent core through a sandbox runner and server-enforced approval service only after the authorization model is complete.
6. Evaluate monetization only after the owner/listing lifecycle is stable. Keep plans, promotions, and payments inactive until separately approved.