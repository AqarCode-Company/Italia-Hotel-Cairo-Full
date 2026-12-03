-- =============================================================================
-- Migration 6: Postgres indexes, trigram search, and RLS InitPlan optimization
-- Additive and idempotent. Apply in Supabase SQL Editor after 000500.
-- =============================================================================

-- ── 1. Missing Foreign Key & Query Indexes ──────────────────────────────────

-- inquiry_notes: queried by (inquiry_id) ordered by created_at desc on detail page
-- and used by ON DELETE CASCADE from inquiries.
create index if not exists inquiry_notes_inquiry_created_idx
  on public.inquiry_notes (inquiry_id, created_at desc);

create index if not exists inquiry_notes_author_idx
  on public.inquiry_notes (author_id)
  where author_id is not null;

-- inquiry_status_history: queried by (inquiry_id) ordered by changed_at desc
-- and used by ON DELETE CASCADE from inquiries.
create index if not exists inquiry_status_history_inquiry_changed_idx
  on public.inquiry_status_history (inquiry_id, changed_at desc);

-- audit_log: /audit filters by table_name, action, created_at desc.
create index if not exists audit_log_created_idx
  on public.audit_log (created_at desc);

create index if not exists audit_log_table_action_created_idx
  on public.audit_log (table_name, action, created_at desc);

-- inquiries: FKs and common dashboard filter columns.
create index if not exists inquiries_source_created_idx
  on public.inquiries (source, created_at desc);

create index if not exists inquiries_room_id_idx
  on public.inquiries (room_id)
  where room_id is not null;

create index if not exists inquiries_assigned_to_idx
  on public.inquiries (assigned_to)
  where assigned_to is not null;

-- Partial index for active arrivals count on /overview.
create index if not exists inquiries_active_check_in_idx
  on public.inquiries (check_in)
  where status not in ('cancelled', 'no_show');

-- rooms: partial index for bookable rooms and FK index on rate_plan_id.
create index if not exists rooms_bookable_sort_idx
  on public.rooms (sort_order)
  where is_bookable = true;

create index if not exists rooms_rate_plan_id_idx
  on public.rooms (rate_plan_id)
  where rate_plan_id is not null;

-- inquiry_rate_limits: PK is (bucket, window_start); cleanup deletes by window_start.
create index if not exists inquiry_rate_limits_window_start_idx
  on public.inquiry_rate_limits (window_start);

-- ── 2. Trigram GIN Indexes for ILIKE '%...%' Dashboard Search ────────────────
-- fetchInquiryList searches reference_code, guest_name, contact_phone, contact_email
-- with leading-wildcard ILIKE, which cannot use B-tree indexes.
create extension if not exists pg_trgm with schema extensions;

create index if not exists inquiries_reference_code_trgm_idx
  on public.inquiries using gin (reference_code extensions.gin_trgm_ops);

create index if not exists inquiries_guest_name_trgm_idx
  on public.inquiries using gin (guest_name extensions.gin_trgm_ops);

create index if not exists inquiries_contact_phone_trgm_idx
  on public.inquiries using gin (contact_phone extensions.gin_trgm_ops)
  where contact_phone is not null;

create index if not exists inquiries_contact_email_trgm_idx
  on public.inquiries using gin (contact_email extensions.gin_trgm_ops)
  where contact_email is not null;

-- ── 3. Harden Helper search_path & Wrap RLS Calls in SELECT (InitPlan) ──────
create or replace function public.is_staff()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(public.app_role() in ('reception', 'admin'), false);
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(public.app_role() = 'admin', false);
$$;

drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or (select public.is_admin()));

drop policy if exists profiles_insert_admin on public.profiles;
create policy profiles_insert_admin
  on public.profiles for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin
  on public.profiles for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists rooms_select_staff on public.rooms;
create policy rooms_select_staff
  on public.rooms for select
  to authenticated
  using ((select public.is_staff()));

drop policy if exists rooms_insert_admin on public.rooms;
create policy rooms_insert_admin
  on public.rooms for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists rooms_update_admin on public.rooms;
create policy rooms_update_admin
  on public.rooms for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists rate_plans_select_staff on public.rate_plans;
create policy rate_plans_select_staff
  on public.rate_plans for select
  to authenticated
  using ((select public.is_staff()));

drop policy if exists rate_plans_insert_admin on public.rate_plans;
create policy rate_plans_insert_admin
  on public.rate_plans for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists rate_plans_update_admin on public.rate_plans;
create policy rate_plans_update_admin
  on public.rate_plans for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists inquiries_select_staff on public.inquiries;
create policy inquiries_select_staff
  on public.inquiries for select
  to authenticated
  using ((select public.is_staff()));

drop policy if exists inquiries_insert_staff on public.inquiries;
create policy inquiries_insert_staff
  on public.inquiries for insert
  to authenticated
  with check ((select public.is_staff()));

drop policy if exists inquiries_update_staff on public.inquiries;
create policy inquiries_update_staff
  on public.inquiries for update
  to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

drop policy if exists inquiry_notes_select_staff on public.inquiry_notes;
create policy inquiry_notes_select_staff
  on public.inquiry_notes for select
  to authenticated
  using ((select public.is_staff()));

drop policy if exists inquiry_notes_insert_staff on public.inquiry_notes;
create policy inquiry_notes_insert_staff
  on public.inquiry_notes for insert
  to authenticated
  with check ((select public.is_staff()) and author_id = (select auth.uid()));

drop policy if exists inquiry_status_history_select_staff on public.inquiry_status_history;
create policy inquiry_status_history_select_staff
  on public.inquiry_status_history for select
  to authenticated
  using ((select public.is_staff()));

drop policy if exists audit_log_select_admin on public.audit_log;
create policy audit_log_select_admin
  on public.audit_log for select
  to authenticated
  using ((select public.is_admin()));
