-- Add request idempotency for safe booking retries.
-- Isolated MVP only; do not apply to production without explicit approval.

alter table public.dar_booking_requests
  add column if not exists idempotency_key text;

create unique index if not exists dar_booking_requests_tenant_idempotency_uidx
  on public.dar_booking_requests (tenant_user_id, idempotency_key)
  where idempotency_key is not null;
