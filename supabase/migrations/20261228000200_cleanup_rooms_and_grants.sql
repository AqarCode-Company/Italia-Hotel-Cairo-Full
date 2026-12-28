-- =============================================================================
-- Migration 14: remove duplicate rooms and tighten access.
--
-- Safe to run twice. Changes no booking, guest or staff data.
-- =============================================================================

-- ── 1. One row per physical room ────────────────────────────────────────────
-- The first seed added four marketing room types. Migration 5 then added the
-- hotel's five real rooms, so staff saw nine rooms and could book a type that
-- has no rate. A type that a booking still points to is kept, but hidden.
delete from public.rooms r
where r.id in ('economy-single', 'superior-room', 'city-double-balcony', 'design-triple-city-view')
  and not exists (select 1 from public.inquiries i where i.room_id = r.id);

update public.rooms
set is_bookable = false
where id in ('economy-single', 'superior-room', 'city-double-balcony', 'design-triple-city-view')
  and is_bookable;

-- ── 2. Grants: only what the apps use ───────────────────────────────────────
-- Supabase grants everything on a new table to `authenticated`, which guests
-- share with staff. RLS still filtered rows, but the narrower grants in earlier
-- migrations had no effect without this revoke.
revoke all on
  public.profiles, public.rooms, public.rate_plans, public.inquiries,
  public.inquiry_notes, public.inquiry_status_history, public.audit_log,
  public.inquiry_rate_limits, public.guest_profiles,
  public.account_deletion_requests, public.notifications
from anon, authenticated;

grant select, insert, update on
  public.profiles, public.rooms, public.rate_plans, public.inquiries
to authenticated;
grant select, insert on public.inquiry_notes to authenticated;
grant select on
  public.inquiry_status_history, public.audit_log, public.guest_profiles,
  public.account_deletion_requests, public.notifications
to authenticated;
grant update (display_name, phone, country, avatar_path) on public.guest_profiles to authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Signed-out visitors have no account to export.
revoke all on function public.export_my_account() from public, anon;
grant execute on function public.export_my_account() to authenticated;

-- ── 3. One read policy per table ────────────────────────────────────────────
-- Same access as before: the owner or staff.
drop policy if exists inquiries_select_own on public.inquiries;
drop policy if exists inquiries_select_staff on public.inquiries;
drop policy if exists inquiries_select_own_or_staff on public.inquiries;
create policy inquiries_select_own_or_staff
  on public.inquiries for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

drop policy if exists account_deletion_requests_select_own on public.account_deletion_requests;
drop policy if exists account_deletion_requests_select_staff on public.account_deletion_requests;
drop policy if exists account_deletion_requests_select_own_or_staff on public.account_deletion_requests;
create policy account_deletion_requests_select_own_or_staff
  on public.account_deletion_requests for select
  to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

-- Requests are created only by request_account_deletion().
drop policy if exists account_deletion_requests_insert_own on public.account_deletion_requests;

-- ── 4. updated_at was never maintained on these two tables ──────────────────
drop trigger if exists guest_profiles_set_updated_at on public.guest_profiles;
create trigger guest_profiles_set_updated_at
  before update on public.guest_profiles
  for each row execute function public.set_updated_at();

drop trigger if exists account_deletion_requests_set_updated_at on public.account_deletion_requests;
create trigger account_deletion_requests_set_updated_at
  before update on public.account_deletion_requests
  for each row execute function public.set_updated_at();
