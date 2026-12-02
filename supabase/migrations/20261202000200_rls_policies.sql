-- =============================================================================
-- Migration 2 of 4: enable RLS everywhere, define policies, set grants.
--
-- Why anon has NO table access at all:
--   The public site never reads or writes these tables directly (decision A9:
--   rooms/rates for the public stay in apps/web/src/data/). The only anonymous
--   write path is the SECURITY DEFINER RPC public.submit_inquiry (migration 3),
--   which validates and rate-limits its input. Revoking every anon grant on
--   every table means a leaked publishable key cannot enumerate or write
--   guest data, staff data, or rates even if RLS policies were ever removed.
--   Realtime read access for the dashboard goes through `authenticated`
--   staff accounts, also filtered by the policies below.
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.rooms enable row level security;
alter table public.rate_plans enable row level security;
alter table public.inquiries enable row level security;
alter table public.inquiry_notes enable row level security;
alter table public.inquiry_status_history enable row level security;
alter table public.audit_log enable row level security;
alter table public.inquiry_rate_limits enable row level security;

-- -----------------------------------------------------------------------------
-- Table grants
-- -----------------------------------------------------------------------------
revoke all on all tables in schema public from anon;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.rooms to authenticated;
grant select, insert, update on public.rate_plans to authenticated;
grant select, insert, update on public.inquiries to authenticated;
grant select, insert on public.inquiry_notes to authenticated;
grant select on public.inquiry_status_history to authenticated;
grant select on public.audit_log to authenticated;

-- inquiry_rate_limits: no grants to anon or authenticated; it is touched only
-- by SECURITY DEFINER functions running as the owner.

-- -----------------------------------------------------------------------------
-- Function privileges
-- app_role/is_staff/is_admin are called inside RLS policies, which execute as
-- the querying role, so authenticated needs EXECUTE on them.
-- generate_reference_code is the default for inquiries.reference_code, which
-- is evaluated as the inserting role (staff dashboard inserts), so
-- authenticated needs EXECUTE on it too.
-- -----------------------------------------------------------------------------
revoke execute on function public.app_role() from public, anon;
revoke execute on function public.is_staff() from public, anon;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.generate_reference_code() from public, anon;
revoke execute on function public.set_updated_at() from public, anon;

grant execute on function public.app_role() to authenticated;
grant execute on function public.is_staff() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.generate_reference_code() to authenticated;

-- -----------------------------------------------------------------------------
-- profiles: staff see their own row; admins manage all.
-- No DELETE policy: profiles are never hard-deleted from the dashboard;
-- deactivation uses is_active.
-- -----------------------------------------------------------------------------
drop policy if exists profiles_select_own_or_admin on public.profiles;
create policy profiles_select_own_or_admin
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or public.is_admin());

drop policy if exists profiles_insert_admin on public.profiles;
create policy profiles_insert_admin
  on public.profiles for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists profiles_update_admin on public.profiles;
create policy profiles_update_admin
  on public.profiles for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- rooms / rate_plans: staff read, admin writes.
-- No DELETE policy (decision A6: no hard deletes).
-- -----------------------------------------------------------------------------
drop policy if exists rooms_select_staff on public.rooms;
create policy rooms_select_staff
  on public.rooms for select
  to authenticated
  using (public.is_staff());

drop policy if exists rooms_insert_admin on public.rooms;
create policy rooms_insert_admin
  on public.rooms for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists rooms_update_admin on public.rooms;
create policy rooms_update_admin
  on public.rooms for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists rate_plans_select_staff on public.rate_plans;
create policy rate_plans_select_staff
  on public.rate_plans for select
  to authenticated
  using (public.is_staff());

drop policy if exists rate_plans_insert_admin on public.rate_plans;
create policy rate_plans_insert_admin
  on public.rate_plans for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists rate_plans_update_admin on public.rate_plans;
create policy rate_plans_update_admin
  on public.rate_plans for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- inquiries: staff only. NO anon policy exists; the public form goes through
-- submit_inquiry (decision A4). No DELETE policy (A6): cancellation is the
-- 'cancelled' status; privacy deletion happens manually in the SQL Editor.
-- -----------------------------------------------------------------------------
drop policy if exists inquiries_select_staff on public.inquiries;
create policy inquiries_select_staff
  on public.inquiries for select
  to authenticated
  using (public.is_staff());

drop policy if exists inquiries_insert_staff on public.inquiries;
create policy inquiries_insert_staff
  on public.inquiries for insert
  to authenticated
  with check (public.is_staff());

drop policy if exists inquiries_update_staff on public.inquiries;
create policy inquiries_update_staff
  on public.inquiries for update
  to authenticated
  using (public.is_staff())
  with check (public.is_staff());

-- -----------------------------------------------------------------------------
-- inquiry_notes: staff read; insert only as the author.
-- No UPDATE/DELETE policies.
-- -----------------------------------------------------------------------------
drop policy if exists inquiry_notes_select_staff on public.inquiry_notes;
create policy inquiry_notes_select_staff
  on public.inquiry_notes for select
  to authenticated
  using (public.is_staff());

drop policy if exists inquiry_notes_insert_staff on public.inquiry_notes;
create policy inquiry_notes_insert_staff
  on public.inquiry_notes for insert
  to authenticated
  with check (public.is_staff() and author_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- inquiry_status_history: staff read only; rows are written by the
-- log_inquiry_changes trigger (migration 4).
-- -----------------------------------------------------------------------------
drop policy if exists inquiry_status_history_select_staff on public.inquiry_status_history;
create policy inquiry_status_history_select_staff
  on public.inquiry_status_history for select
  to authenticated
  using (public.is_staff());

-- -----------------------------------------------------------------------------
-- audit_log: admin read only; rows are written by the audit_row trigger.
-- -----------------------------------------------------------------------------
drop policy if exists audit_log_select_admin on public.audit_log;
create policy audit_log_select_admin
  on public.audit_log for select
  to authenticated
  using (public.is_admin());

-- inquiry_rate_limits: RLS enabled, intentionally NO policies, so no
-- authenticated or anon role can read or write it; only SECURITY DEFINER
-- functions (owner) touch it.
