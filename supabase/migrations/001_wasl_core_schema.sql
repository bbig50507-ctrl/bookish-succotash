-- WASL core schema (isolated development branch only)
-- Apply only to a disposable Supabase project after review. Do not run in production.
-- No payment, identity-document, biometric, or escrow data is stored here.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.properties (
  property_ref text primary key,
  owner_id uuid not null references auth.users(id) on delete restrict,
  title text not null check (char_length(trim(title)) between 3 and 160),
  description text not null default '',
  country_code char(2),
  city text,
  property_type text not null check (property_type in ('apartment','house','villa','hotel','cabin','other')),
  nightly_price numeric(12,2) not null check (nightly_price >= 0),
  currency char(3) not null default 'USD',
  max_guests integer not null default 1 check (max_guests between 1 and 100),
  status text not null default 'draft' check (status in ('draft','published','paused','archived')),
  identity_verification_status text not null default 'not_provided'
    check (identity_verification_status in ('not_provided','pending','verified','rejected','expired','manual_review')),
  ownership_verification_status text not null default 'not_provided'
    check (ownership_verification_status in ('not_provided','pending','verified','rejected','expired','manual_review')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_ref text not null references public.properties(property_ref) on delete restrict,
  guest_id uuid not null references auth.users(id) on delete restrict,
  check_in date not null,
  check_out date not null,
  guest_count integer not null check (guest_count between 1 and 100),
  customer_note text check (customer_note is null or char_length(customer_note) <= 1000),
  status text not null default 'pending_review'
    check (status in ('pending_review','accepted','rejected','cancelled','completed')),
  owner_response_note text check (owner_response_note is null or char_length(owner_response_note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint bookings_valid_dates check (check_out > check_in)
);

create index if not exists properties_owner_id_idx on public.properties(owner_id);
create index if not exists properties_public_search_idx on public.properties(status, country_code, city);
create index if not exists bookings_guest_id_idx on public.bookings(guest_id, created_at desc);
create index if not exists bookings_property_ref_idx on public.bookings(property_ref, check_in, check_out);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists properties_set_updated_at on public.properties;
create trigger properties_set_updated_at before update on public.properties
for each row execute function public.set_updated_at();

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at before update on public.bookings
for each row execute function public.set_updated_at();

-- Prevent either party from rewriting the identity, dates, guest count, or property
-- after a booking has been created. The owner may only change status and response note;
-- the guest may only cancel their own request.
create or replace function public.guard_booking_update()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.id is distinct from old.id
     or new.property_ref is distinct from old.property_ref
     or new.guest_id is distinct from old.guest_id
     or new.check_in is distinct from old.check_in
     or new.check_out is distinct from old.check_out
     or new.guest_count is distinct from old.guest_count
     or new.customer_note is distinct from old.customer_note
     or new.created_at is distinct from old.created_at then
    raise exception 'Booking details are immutable after creation';
  end if;

  if auth.uid() = old.guest_id then
    if new.status <> 'cancelled' or new.owner_response_note is distinct from old.owner_response_note then
      raise exception 'Guests may only cancel their own booking';
    end if;
  else
    if new.status not in ('accepted','rejected','completed')
       or new.owner_response_note is distinct from old.owner_response_note
          and char_length(coalesce(new.owner_response_note, '')) > 1000 then
      raise exception 'Invalid owner booking update';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists bookings_guard_update on public.bookings;
create trigger bookings_guard_update before update on public.bookings
for each row execute function public.guard_booking_update();

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.bookings enable row level security;

-- Profiles are private to their owner.
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Public visitors can see published properties; owners manage only their own rows.
drop policy if exists properties_public_read on public.properties;
create policy properties_public_read on public.properties
for select to anon, authenticated
using (status = 'published' or owner_id = (select auth.uid()));
drop policy if exists properties_owner_insert on public.properties;
create policy properties_owner_insert on public.properties
for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists properties_owner_update on public.properties;
create policy properties_owner_update on public.properties
for update to authenticated using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));
drop policy if exists properties_owner_delete on public.properties;
create policy properties_owner_delete on public.properties
for delete to authenticated using (owner_id = (select auth.uid()));

-- Guests create/read their own requests. Property owners can read/update requests
-- for their own properties. The trigger above limits which booking fields can change.
drop policy if exists bookings_guest_insert on public.bookings;
create policy bookings_guest_insert on public.bookings
for insert to authenticated
with check (
  guest_id = (select auth.uid())
  and status = 'pending_review'
  and exists (
    select 1 from public.properties p
    where p.property_ref = bookings.property_ref
      and p.status = 'published'
      and p.max_guests >= bookings.guest_count
  )
);
drop policy if exists bookings_guest_read on public.bookings;
create policy bookings_guest_read on public.bookings
for select to authenticated using (guest_id = (select auth.uid()));
drop policy if exists bookings_owner_read on public.bookings;
create policy bookings_owner_read on public.bookings
for select to authenticated using (
  exists (
    select 1 from public.properties p
    where p.property_ref = bookings.property_ref
      and p.owner_id = (select auth.uid())
  )
);
drop policy if exists bookings_guest_cancel on public.bookings;
create policy bookings_guest_cancel on public.bookings
for update to authenticated
using (guest_id = (select auth.uid()))
with check (guest_id = (select auth.uid()) and status = 'cancelled');
drop policy if exists bookings_owner_update on public.bookings;
create policy bookings_owner_update on public.bookings
for update to authenticated
using (
  exists (
    select 1 from public.properties p
    where p.property_ref = bookings.property_ref
      and p.owner_id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from public.properties p
    where p.property_ref = bookings.property_ref
      and p.owner_id = (select auth.uid())
  )
  and status in ('accepted','rejected','completed')
);

-- Intentionally absent: payment tables, service-role access, identity images,
-- biometric templates, public document URLs, and automatic owner verification.
