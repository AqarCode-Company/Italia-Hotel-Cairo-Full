-- =============================================================================
-- Migration 12: in-app notifications for guest accounts (Italia Hotel Cairo)
--
-- Why: guests with an account need to know what happens to their bookings
-- without polling. Rows are written only server-side (SECURITY DEFINER
-- functions called by triggers that observe public.inquiries), delivered
-- in-app over Supabase Realtime, and read state is per guest.
--
-- A row stores no display text: it carries the kind and the data
-- (reference_code, status, ...), and the app renders copy from i18n so both
-- languages work.
--
-- This migration does not touch public.submit_inquiry or
-- public.claim_inquiries: the triggers only observe inquiries.
--
-- Idempotent: safe to re-run. Do not edit earlier migrations.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. The table and its indexes
-- -----------------------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('booking_created', 'booking_linked', 'booking_status')),
  data jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- The list: newest first per guest.
create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

-- The unread count.
create index if not exists notifications_user_unread_idx
  on public.notifications (user_id)
  where read_at is null;

-- -----------------------------------------------------------------------------
-- 2. RLS and the narrowest grants in the project.
-- Guests may read their own rows and change only read_at on them. There is
-- no insert or delete policy: browsers never write rows, only the definer
-- functions below do.
-- -----------------------------------------------------------------------------
alter table public.notifications enable row level security;

revoke all on public.notifications from anon;

grant select on public.notifications to authenticated;
-- Column-level: even with the update policy, read_at is the only writable column.
grant update (read_at) on public.notifications to authenticated;

drop policy if exists notifications_select_own on public.notifications;
create policy notifications_select_own
  on public.notifications for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own
  on public.notifications for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- No insert or delete policy on purpose, and row level security is not
-- forced: the SECURITY DEFINER writer runs as the table owner.

-- -----------------------------------------------------------------------------
-- 3. Realtime: the same guarded publication change migration 4 used for
-- inquiries. Realtime applies RLS to a signed-in subscriber, so the
-- select-own policy is all a client needs.
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'notifications'
     ) then
    alter publication supabase_realtime add table public.notifications;
  end if;
end
$$;

-- -----------------------------------------------------------------------------
-- 4. The one writer.
--
-- EMAIL SEAM: when an email provider is added, this is the single place a
-- send is queued, and only for the critical kinds named in
-- docs/notifications.md: booking_created, and booking_status when the new
-- status is confirmed or cancelled. booking_linked would not email.
-- No provider is wired yet.
-- -----------------------------------------------------------------------------
create or replace function public.create_notification(
  p_user_id uuid,
  p_kind text,
  p_data jsonb default '{}'::jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if p_user_id is null then
    return null;
  end if;

  if p_kind not in ('booking_created', 'booking_linked', 'booking_status') then
    raise exception 'unknown_notification_kind:%', p_kind using errcode = 'P0001';
  end if;

  insert into public.notifications (user_id, kind, data)
  values (p_user_id, p_kind, coalesce(p_data, '{}'::jsonb))
  returning id into v_id;

  return v_id;
end;
$$;

-- Only triggers and server-side code call this; a browser never can.
revoke all on function public.create_notification(uuid, text, jsonb)
  from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- 5. Three observing triggers. Each function only writes a notification: it
-- never updates inquiries and never raises, so it can never fail a booking.
-- -----------------------------------------------------------------------------
create or replace function public.notify_booking_created()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_notification(
    new.user_id,
    'booking_created',
    jsonb_build_object('reference_code', new.reference_code)
  );
  return null;
exception when others then
  return null;
end;
$$;

create or replace function public.notify_booking_linked()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_notification(
    new.user_id,
    'booking_linked',
    jsonb_build_object('reference_code', new.reference_code)
  );
  return null;
exception when others then
  return null;
end;
$$;

create or replace function public.notify_booking_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.create_notification(
    new.user_id,
    'booking_status',
    jsonb_build_object(
      'reference_code', new.reference_code,
      'status', new.status
    )
  );
  return null;
exception when others then
  return null;
end;
$$;

revoke all on function public.notify_booking_created() from public, anon, authenticated;
revoke all on function public.notify_booking_linked() from public, anon, authenticated;
revoke all on function public.notify_booking_status() from public, anon, authenticated;

drop trigger if exists inquiries_notify_booking_created on public.inquiries;
create trigger inquiries_notify_booking_created
  after insert on public.inquiries
  for each row
  when (new.user_id is not null)
  execute function public.notify_booking_created();

drop trigger if exists inquiries_notify_booking_linked on public.inquiries;
create trigger inquiries_notify_booking_linked
  after update on public.inquiries
  for each row
  when (old.user_id is null and new.user_id is not null)
  execute function public.notify_booking_linked();

drop trigger if exists inquiries_notify_booking_status on public.inquiries;
create trigger inquiries_notify_booking_status
  after update of status on public.inquiries
  for each row
  when (new.user_id is not null and old.status is distinct from new.status)
  execute function public.notify_booking_status();

-- =============================================================================
-- Owner: apply this file by hand in the Supabase SQL Editor as
-- supabase/migrations/20261207000100_notifications.sql (the twelfth file,
-- after the Stage 3 migration). Then run the notification checks in
-- docs/notifications.md.
-- =============================================================================
