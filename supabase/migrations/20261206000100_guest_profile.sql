-- =============================================================================
-- Migration 11: guest profile, avatars, data export and deletion requests
-- (Italia Hotel Cairo, Stage 3)
--
-- Why: /account becomes a real profile page. Guests get their own table,
-- public.guest_profiles, keyed by auth.users.id with owner-only RLS and no
-- staff policy. Staff stay in public.profiles: nothing here inserts, updates
-- or deletes a public.profiles row, and no trigger on auth.users writes to it.
-- A guest auth account can therefore never become staff through the website.
--
-- The avatar bucket is private, one folder per user (avatars/<uid>/...), so
-- nobody can list or read another guest's folder. The page renders avatars
-- through short-lived signed URLs created server-side.
--
-- Idempotent: safe to re-run. Do not edit earlier migrations.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Guest profile table (owner-only; no staff policy: the dashboard does not
-- read this table).
-- -----------------------------------------------------------------------------
create table if not exists public.guest_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '',
  phone text,
  country text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.guest_profiles enable row level security;

revoke all on public.guest_profiles from anon;
grant select on public.guest_profiles to authenticated;
grant update (display_name, phone, country, avatar_path) on public.guest_profiles to authenticated;

drop policy if exists guest_profiles_select_own on public.guest_profiles;
create policy guest_profiles_select_own
  on public.guest_profiles for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists guest_profiles_insert_own on public.guest_profiles;
create policy guest_profiles_insert_own
  on public.guest_profiles for insert
  to authenticated
  with check (user_id = (select auth.uid()));

drop policy if exists guest_profiles_update_own on public.guest_profiles;
create policy guest_profiles_update_own
  on public.guest_profiles for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- No delete policy: account deletion is a staff-processed request, not a
-- client-side row deletion.

-- Creates the default row on first visit instead of a trigger on auth.users.
create or replace function public.ensure_guest_profile()
returns public.guest_profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_profile public.guest_profiles;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;

  insert into public.guest_profiles (user_id)
  values (v_uid)
  on conflict (user_id) do nothing;

  select *
  into v_profile
  from public.guest_profiles g
  where g.user_id = v_uid;

  return v_profile;
end;
$$;

revoke all on function public.ensure_guest_profile() from public, anon;
grant execute on function public.ensure_guest_profile() to authenticated;

-- -----------------------------------------------------------------------------
-- 2. Account deletion requests: one open request per guest, worked by staff
-- later. The staff UPDATE path arrives with the dashboard stage.
-- -----------------------------------------------------------------------------
create table if not exists public.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'requested'
    check (status in ('requested', 'in_progress', 'completed', 'withdrawn')),
  note text,
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists account_deletion_requests_open_unique
  on public.account_deletion_requests (user_id)
  where status in ('requested', 'in_progress');

alter table public.account_deletion_requests enable row level security;

revoke all on public.account_deletion_requests from anon;
grant select on public.account_deletion_requests to authenticated;

drop policy if exists account_deletion_requests_select_own on public.account_deletion_requests;
create policy account_deletion_requests_select_own
  on public.account_deletion_requests for select
  to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists account_deletion_requests_insert_own on public.account_deletion_requests;
create policy account_deletion_requests_insert_own
  on public.account_deletion_requests for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- Staff can read the queue. The update path arrives with the dashboard stage.
drop policy if exists account_deletion_requests_select_staff on public.account_deletion_requests;
create policy account_deletion_requests_select_staff
  on public.account_deletion_requests for select
  to authenticated
  using (public.is_staff());

-- -----------------------------------------------------------------------------
-- 3. Avatar bucket: private, one folder per user, 2 MB, images only.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists avatars_select_own on storage.objects;
create policy avatars_select_own
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_insert_own on storage.objects;
create policy avatars_insert_own
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_update_own on storage.objects;
create policy avatars_update_own
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists avatars_delete_own on storage.objects;
create policy avatars_delete_own
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- No anon policy and no public read: nobody lists or reads another guest's
-- folder.

-- -----------------------------------------------------------------------------
-- 4. Export RPC: no parameter, so it can never be pointed at another user.
-- -----------------------------------------------------------------------------
create or replace function public.export_my_account()
returns jsonb
language sql
security definer
set search_path = ''
stable
as $$
  select jsonb_build_object(
    'exported_at', now(),
    'profile', (
      select to_jsonb(g)
      from public.guest_profiles g
      where g.user_id = (select auth.uid())
    ),
    'bookings', coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'reference_code', i.reference_code,
          'status', i.status,
          'room_label', i.room_label,
          'check_in', i.check_in,
          'check_out', i.check_out,
          'guests', i.guests,
          'guest_name', i.guest_name,
          'contact_phone', i.contact_phone,
          'contact_email', i.contact_email,
          'created_at', i.created_at
        )
        order by i.created_at desc
      )
      from public.inquiries i
      where i.user_id = (select auth.uid())
    ), '[]'::jsonb),
    'deletion_request', (
      select to_jsonb(d)
      from public.account_deletion_requests d
      where d.user_id = (select auth.uid())
        and d.status in ('requested', 'in_progress')
      order by d.requested_at desc
      limit 1
    )
  );
$$;

revoke all on function public.export_my_account() from public;
grant execute on function public.export_my_account() to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Deletion request RPC: idempotent, returns the open request's timestamp.
-- -----------------------------------------------------------------------------
create or replace function public.request_account_deletion()
returns timestamptz
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_requested timestamptz;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;

  select d.requested_at
  into v_requested
  from public.account_deletion_requests d
  where d.user_id = v_uid
    and d.status in ('requested', 'in_progress')
  order by d.requested_at desc
  limit 1;

  if v_requested is not null then
    return v_requested;
  end if;

  insert into public.account_deletion_requests (user_id)
  values (v_uid)
  on conflict do nothing
  returning requested_at into v_requested;

  if v_requested is null then
    select d.requested_at
    into v_requested
    from public.account_deletion_requests d
    where d.user_id = v_uid
      and d.status in ('requested', 'in_progress')
    order by d.requested_at desc
    limit 1;
  end if;

  return v_requested;
end;
$$;

revoke all on function public.request_account_deletion() from public, anon;
grant execute on function public.request_account_deletion() to authenticated;

-- =============================================================================
-- Owner: apply this file by hand in the Supabase SQL Editor as
-- supabase/migrations/20261206000100_guest_profile.sql (the eleventh file,
-- after the Stage 2 migration). Then verify the avatar bucket, the export and
-- the deletion request with the checks in docs/auth.md.
-- =============================================================================
