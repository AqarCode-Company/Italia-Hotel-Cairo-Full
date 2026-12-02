-- =============================================================================
-- Core schema for booking inquiries (Italia Hotel Cairo)
-- Migration 1 of 4: helper functions, tables, indexes, updated_at triggers.
--
-- Conventions used across all migrations:
--   * idempotent DDL where reasonable (create table if not exists,
--     create or replace function, drop trigger if exists before create).
--   * text + CHECK constraints instead of enums, so values can change
--     without an enum migration.
--   * no hotel policy facts live in these files; the only seeded numbers
--     come from apps/web/src/data/ (owner-provided, status 'owner').
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Reference code generator
-- Format: IHC-<YYMMDD in Africa/Cairo>-<4 chars> using the alphabet
-- 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' (no 0/O/1/I/L, to avoid lookalikes).
-- Uniqueness is guarded by the unique constraint on inquiries.reference_code;
-- callers retry on unique_violation (see submit_inquiry).
-- -----------------------------------------------------------------------------
create or replace function public.generate_reference_code()
returns text
language sql
volatile
as $$
  select 'IHC-'
    || to_char(now() at time zone 'Africa/Cairo', 'YYMMDD')
    || '-'
    || substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1)
    || substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1)
    || substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1)
    || substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + floor(random() * 31)::int, 1);
$$;

-- -----------------------------------------------------------------------------
-- updated_at maintenance trigger function
-- -----------------------------------------------------------------------------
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

-- -----------------------------------------------------------------------------
-- profiles: staff accounts. NO automatic creation trigger exists on purpose:
-- a profile row is created only when an admin inserts one for an auth.users
-- user (see docs/supabase-setup.md, "first admin").
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null check (role in ('reception', 'admin')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Role helpers used by RLS policies (see migration 2).
-- SECURITY DEFINER so the policy can read public.profiles without granting
-- that table to every querying role. search_path is pinned to ''.
-- -----------------------------------------------------------------------------
create or replace function public.app_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.is_active
  limit 1;
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
as $$
  select coalesce(public.app_role() in ('reception', 'admin'), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(public.app_role() = 'admin', false);
$$;

-- -----------------------------------------------------------------------------
-- rate_plans: mirrors apps/web/src/data/rates.ts (owner-provided amounts).
-- Dashboard-only for now (decision A9); the public site keeps reading
-- the file-based data.
-- -----------------------------------------------------------------------------
create table if not exists public.rate_plans (
  id text primary key check (id in ('single', 'double', 'triple')),
  guests smallint not null,
  price_egp numeric(10, 2),
  price_usd numeric(10, 2),
  status text not null check (status in ('owner', 'verified', 'unconfirmed')),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- rooms: ids must equal the room ids in apps/web/src/data/rooms.ts.
-- rate_plan_id is deliberately nullable and seeded NULL: the mapping between
-- rooms and rate categories is an open owner decision (A10).
-- -----------------------------------------------------------------------------
create table if not exists public.rooms (
  id text primary key,
  name_en text,
  name_ar text,
  status text not null check (status in ('verified', 'unconfirmed')),
  is_bookable boolean not null default false,
  rate_plan_id text references public.rate_plans (id),
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- inquiries: the core record. This is an INQUIRY, not a confirmed booking
-- (decision A1): no room availability, no payments.
--
-- The `guests` bound (1..20) is a TECHNICAL SANITY LIMIT to reject garbage
-- input. It is NOT a hotel occupancy rule; occupancy rules are an open
-- owner decision.
--
-- Table-level checks:
--   * at least one contact channel (phone or email),
--   * check_out after check_in when both dates are present.
-- Direct anon access does not exist (see migration 2); the public form
-- writes only through public.submit_inquiry (decision A4).
-- -----------------------------------------------------------------------------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique default public.generate_reference_code(),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'confirmed', 'cancelled', 'no_show')),
  source text not null default 'web_form'
    check (source in ('web_form', 'whatsapp', 'phone', 'walk_in', 'manual')),
  room_id text references public.rooms (id),
  room_label text,
  check_in date,
  check_out date,
  guests smallint check (guests between 1 and 20),
  guest_name text not null check (char_length(btrim(guest_name)) between 2 and 120),
  contact_phone text check (contact_phone ~ '^[0-9+() -]{6,25}$'),
  contact_email text check (
    char_length(contact_email) <= 254
    and contact_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  language text check (language in ('ar', 'en')),
  nationality_group text check (nationality_group in ('egyptian', 'foreign')),
  arrival_time text check (char_length(arrival_time) <= 40),
  notes text check (char_length(notes) <= 1000),
  consent_at timestamptz,
  consent_version text,
  quoted_amount numeric(10, 2),
  quoted_currency text check (quoted_currency in ('EGP', 'USD')),
  assigned_to uuid references public.profiles (id),
  created_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint inquiries_contact_present
    check (contact_phone is not null or contact_email is not null),
  constraint inquiries_dates_ordered
    check (check_in is null or check_out is null or check_out > check_in)
);

create index if not exists inquiries_status_created_idx
  on public.inquiries (status, created_at desc);
create index if not exists inquiries_created_idx
  on public.inquiries (created_at desc);
create index if not exists inquiries_check_in_idx
  on public.inquiries (check_in);

-- -----------------------------------------------------------------------------
-- inquiry_notes: staff notes on an inquiry.
-- -----------------------------------------------------------------------------
create table if not exists public.inquiry_notes (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  author_id uuid references public.profiles (id),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- inquiry_status_history: written by trigger only (migration 4); no direct
-- write policies exist.
-- -----------------------------------------------------------------------------
create table if not exists public.inquiry_status_history (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid,
  changed_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- audit_log: row-level audit trail for staff mutations.
-- NOTE: audit rows contain personal data (guest names, contact details) and
-- therefore fall under the retention decision (A13, currently undecided).
-- -----------------------------------------------------------------------------
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- inquiry_rate_limits: counters for submit_inquiry rate limiting.
-- RLS enabled with NO policies (migration 2): only SECURITY DEFINER
-- functions (which run as the table owner) may touch it.
-- -----------------------------------------------------------------------------
create table if not exists public.inquiry_rate_limits (
  bucket text not null,
  window_start timestamptz not null,
  hits int not null default 0,
  primary key (bucket, window_start)
);

-- -----------------------------------------------------------------------------
-- updated_at triggers
-- -----------------------------------------------------------------------------
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists rooms_set_updated_at on public.rooms;
create trigger rooms_set_updated_at
  before update on public.rooms
  for each row execute function public.set_updated_at();

drop trigger if exists rate_plans_set_updated_at on public.rate_plans;
create trigger rate_plans_set_updated_at
  before update on public.rate_plans
  for each row execute function public.set_updated_at();

drop trigger if exists inquiries_set_updated_at on public.inquiries;
create trigger inquiries_set_updated_at
  before update on public.inquiries
  for each row execute function public.set_updated_at();
