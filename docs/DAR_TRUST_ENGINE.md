# Dar Trust Engine — isolated MVP

**Status:** Source implementation committed to `dar/isolated-mvp`. Not deployed.
**Mode:** Real user authentication is expected when deployed, but identity/provider records must remain synthetic until the founder explicitly approves a live KYC integration.

## Booking gate

The Edge Function `dar-create-booking` accepts an authenticated POST request and creates a booking request only when all checks pass:

1. The caller has a valid Supabase Auth access token.
2. The caller is not the owner of the listing.
3. The caller's latest identity-check record is `verified` and not expired.
4. The supplied owner user's latest identity-check record is `verified` and not expired.
5. The exact listing and owner pair has a verified `ownership` or `authorization` property check that is not expired.
6. An `Idempotency-Key` is supplied, preventing duplicate booking requests on client retries.

Successful requests are created with status `pending_owner`. The function never charges a payment method and does not accept a price or payment instruction.

## Request contract

Headers:
- `Authorization: Bearer <Supabase access token>`
- `Content-Type: application/json`
- `Idempotency-Key: <8–128 characters: letters, digits, dot, underscore, colon, hyphen>`

Body:
```json
{
  "listing_id": "demo-listing-001",
  "owner_user_id": "00000000-0000-4000-8000-000000000001"
}
```

The owner ID is not trusted by itself: it must match a verified property-check record for the exact listing.

## Environment

The function requires server-side environment variables:
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key must never be included in browser code, source control, client config, or logs. Configure it only as a protected Edge Function secret.

## Response/error codes

- `401`: missing or invalid authentication.
- `403 tenant_identity_verification_required`: tenant's latest identity result is not verified/current.
- `403 owner_identity_not_verified`: owner's latest identity result is not verified/current.
- `403 property_ownership_or_authorization_required`: no current verified ownership/authorization record for this listing and owner.
- `400`: malformed request, missing idempotency key, or owner trying to book their own listing.
- `200`: idempotent replay of an existing request.
- `201`: new booking request created.

## Important implementation boundary

The current repository's listing model is still demo/static data. The trust migration uses `listing_id` as text and this function validates it against verified property-check records; before production, connect it to the authoritative listings table and derive the owner from that table rather than accepting the owner ID from the client. Add server-side rate limiting, abuse monitoring, notification delivery, cancellation/expiry rules, and automated tests before enabling public traffic.

Identity-provider callbacks and property-review decisions must be authenticated server-to-server workflows. Client applications must not be allowed to write verified status values. Keep raw ID scans, passport scans, selfies, face templates, and document numbers out of these tables.

## Manual test matrix (synthetic records only)

- No bearer token → 401.
- Tenant has no identity record → 403.
- Tenant's latest result is rejected or expired, even if an older record is verified → 403.
- Owner's latest result is pending/rejected/expired → 403.
- No verified ownership/authorization record for the listing-owner pair → 403.
- All trust checks pass → 201 and `pending_owner`.
- Repeat same request with same tenant and idempotency key → 200 with same booking ID.
- Owner attempts to book their own listing → 400.

## Deployment boundary

Do not deploy this function, apply migrations to the connected Supabase project, configure a real KYC provider, or enable real bookings/payments without explicit founder approval.
