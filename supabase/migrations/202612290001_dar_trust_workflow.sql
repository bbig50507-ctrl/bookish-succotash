-- Dar Trust workflow foundation
-- Draft migration for the isolated MVP branch only.
-- Do not apply to a live Supabase project without explicit founder approval.
-- Raw identity documents, selfies, biometric templates, and document numbers are
-- intentionally NOT stored in these tables.

create extension if not exists pgcrypto;

create table if not exists public.dar_identity_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null,
  provider_reference text not null unique,
  issuing_country char(2) not null,
  document_type text not null check (document_type in ('biometric_id_card', 'biometric_passport')),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected', 'expired', 'manual_review')),
  checked_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists dar_identity_checks_user_created_idx
  on public.dar_identity_checks (user_id, created_at desc);

create table if not exists public.dar_property_checks (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  check_type text not null check (check_type in ('ownership', 'authorization', 'property_facts')),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected', 'expired', 'manual_review')),
  reviewer_note_private text,
  verified_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (listing_id, check_type)
);

create index if not exists dar_property_checks_owner_idx
  on public.dar_property_checks (owner_user_id, created_at desc);
create index if not exists dar_property_checks_listing_idx
  on public.dar_property_checks (listing_id, status);

create table if not exists public.dar_booking_requests (
  id uuid primary key default gen_random_uuid(),
  listing_id text not null,
  owner_user_id uuid not null references auth.users(id) on delete restrict,
  tenant_user_id uuid not null references auth.users(id) on delete restrict,
  status text not null default 'verification_required'
    check (status in ('verification_required', 'pending_owner', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (owner_user_id <> tenant_user_id)
);

create index if not exists dar_booking_requests_tenant_idx
  on public.dar_booking_requests (tenant_user_id, created_at desc);
create index if not exists dar_booking_requests_owner_idx
  on public.dar_booking_requests (owner_user_id, created_at desc);

-- Append-only operational audit trail. Writes should be performed by trusted
-- server-side functions using the service role; never expose this table publicly.
create table if not exists public.dar_trust_audit_events (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id) on delete set null,
  subject_user_id uuid references auth.users(id) on delete set null,
  listing_id text,
  event_type text not null,
  event_details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists dar_trust_audit_subject_idx
  on public.dar_trust_audit_events (subject_user_id, created_at desc);

alter table public.dar_identity_checks enable row level security;
alter table public.dar_property_checks enable row level security;
alter table public.dar_booking_requests enable row level security;
alter table public.dar_trust_audit_events enable row level security;

-- Users can inspect only their own identity-check status.
create policy "Users read own identity check status"
  on public.dar_identity_checks for select
  to authenticated
  using (auth.uid() = user_id);

-- Owners can inspect their own property-check status. No client-side writes:
-- provider callbacks and reviewer decisions must go through trusted server code.
create policy "Owners read own property check status"
  on public.dar_property_checks for select
  to authenticated
  using (auth.uid() = owner_user_id);

-- A tenant and the relevant owner can see a booking request.
create policy "Booking participants read request"
  on public.dar_booking_requests for select
  to authenticated
  using (auth.uid() = tenant_user_id or auth.uid() = owner_user_id);

-- Tenant may create a request only for themselves. Server-side code must still
-- validate listing ownership, identity status, and property verification.
create policy "Tenant creates own booking request"
  on public.dar_booking_requests for insert
  to authenticated
  with check (auth.uid() = tenant_user_id);

-- No user-facing policies are granted for audit events.
-- No client-side update/delete policies are granted on verification records.
