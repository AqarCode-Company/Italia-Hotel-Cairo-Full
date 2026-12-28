-- =============================================================================
-- Migration 13: Wi-Fi details for guests during a confirmed stay
-- (Italia Hotel Cairo)
--
-- Why: the website shows the hotel Wi-Fi name, password and QR code to a
-- signed-in guest, only from the check-in day to the check-out day of a
-- confirmed booking. The website is public, so the password never sits in the
-- code or on a public page.
--
-- Admins manage one row in public.hotel_wifi from the dashboard. Guests have no
-- policy on that table: they read it only through public.get_my_stay_wifi().
--
-- Idempotent: safe to re-run. No network name or password belongs in this file.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. One-row settings table. password null means an open network.
-- Limits follow the Wi-Fi standard: names up to 32 bytes, WPA passphrases of
-- 8 to 63 printable ASCII characters.
-- -----------------------------------------------------------------------------
create table if not exists public.hotel_wifi (
  id boolean primary key default true check (id),
  ssid text not null check (octet_length(ssid) between 1 and 32 and ssid = btrim(ssid)),
  password text check (password ~ '^[ -~]{8,63}$'),
  updated_at timestamptz not null default now()
);

alter table public.hotel_wifi enable row level security;

revoke all on public.hotel_wifi from anon, authenticated;
grant select on public.hotel_wifi to authenticated;
grant insert (id, ssid, password) on public.hotel_wifi to authenticated;
grant update (id, ssid, password) on public.hotel_wifi to authenticated;

drop policy if exists hotel_wifi_select_admin on public.hotel_wifi;
create policy hotel_wifi_select_admin
  on public.hotel_wifi for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists hotel_wifi_insert_admin on public.hotel_wifi;
create policy hotel_wifi_insert_admin
  on public.hotel_wifi for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists hotel_wifi_update_admin on public.hotel_wifi;
create policy hotel_wifi_update_admin
  on public.hotel_wifi for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop trigger if exists hotel_wifi_set_updated_at on public.hotel_wifi;
create trigger hotel_wifi_set_updated_at
  before update on public.hotel_wifi
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- 2. Audit trail. The shared audit_row() copies whole rows, which would keep
-- every old password in audit_log, so this one records only that it changed.
-- -----------------------------------------------------------------------------
create or replace function public.audit_hotel_wifi()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, table_name, record_id, old_data, new_data)
  values (
    (select auth.uid()),
    tg_op,
    'hotel_wifi',
    'hotel_wifi',
    case when tg_op = 'UPDATE' then jsonb_build_object('ssid', old.ssid) end,
    jsonb_build_object(
      'ssid', new.ssid,
      'password_changed', tg_op = 'INSERT' or new.password is distinct from old.password
    )
  );
  return null;
end;
$$;

revoke all on function public.audit_hotel_wifi() from public, anon, authenticated;

drop trigger if exists hotel_wifi_audit on public.hotel_wifi;
create trigger hotel_wifi_audit
  after insert or update on public.hotel_wifi
  for each row execute function public.audit_hotel_wifi();

-- -----------------------------------------------------------------------------
-- 3. Guest read. No parameter, so it can never be pointed at another guest or
-- another date. Returns no row outside a confirmed stay. Days are Cairo days.
-- -----------------------------------------------------------------------------
create or replace function public.get_my_stay_wifi()
returns table (ssid text, password text)
language sql
stable
security definer
set search_path = ''
as $$
  select w.ssid, w.password
  from public.hotel_wifi w
  where exists (
    select 1
    from public.inquiries i
    where i.user_id = (select auth.uid())
      and i.status = 'confirmed'
      and (now() at time zone 'Africa/Cairo')::date between i.check_in and i.check_out
  );
$$;

revoke all on function public.get_my_stay_wifi() from public, anon, authenticated;
grant execute on function public.get_my_stay_wifi() to authenticated;

-- =============================================================================
-- Owner: apply this file by hand in the Supabase SQL Editor (the thirteenth
-- file), then enter the network name and password in the dashboard, Wi-Fi page.
-- =============================================================================
