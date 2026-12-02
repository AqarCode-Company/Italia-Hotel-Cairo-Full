-- =============================================================================
-- Migration 4 of 4: history + audit triggers, and Realtime for inquiries.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- log_inquiry_changes: after insert, record (null -> 'new'); after update,
-- record a history row only when the status actually changed. changed_by is
-- the acting auth user (null for submit_inquiry, which runs as anon).
-- SECURITY DEFINER so the trigger can write inquiry_status_history without
-- granting that table to the mutating role.
-- -----------------------------------------------------------------------------
create or replace function public.log_inquiry_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.inquiry_status_history (inquiry_id, from_status, to_status, changed_by)
    values (new.id, null, new.status, (select auth.uid()));
  elsif tg_op = 'UPDATE' and new.status is distinct from old.status then
    insert into public.inquiry_status_history (inquiry_id, from_status, to_status, changed_by)
    values (new.id, old.status, new.status, (select auth.uid()));
  end if;
  return null;
end;
$$;

revoke execute on function public.log_inquiry_changes() from public, anon;

drop trigger if exists inquiries_log_status_history on public.inquiries;
create trigger inquiries_log_status_history
  after insert or update on public.inquiries
  for each row execute function public.log_inquiry_changes();

-- -----------------------------------------------------------------------------
-- audit_row: after insert/update/delete on inquiries, rooms, rate_plans,
-- profiles. The record id is taken from to_jsonb(new) or to_jsonb(old).
-- NOTE: audit rows contain personal data and fall under the retention
-- decision (A13, currently undecided).
-- SECURITY DEFINER so the trigger can write audit_log without granting that
-- table to the mutating role.
-- -----------------------------------------------------------------------------
create or replace function public.audit_row()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
  v_record_id text;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    v_old := to_jsonb(old);
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    v_new := to_jsonb(new);
  end if;
  v_record_id := coalesce(v_new->>'id', v_old->>'id');
  insert into public.audit_log (actor_id, action, table_name, record_id, old_data, new_data)
  values ((select auth.uid()), tg_op, tg_table_name, v_record_id, v_old, v_new);
  return null;
end;
$$;

revoke execute on function public.audit_row() from public, anon;

drop trigger if exists inquiries_audit on public.inquiries;
create trigger inquiries_audit
  after insert or update or delete on public.inquiries
  for each row execute function public.audit_row();

drop trigger if exists rooms_audit on public.rooms;
create trigger rooms_audit
  after insert or update or delete on public.rooms
  for each row execute function public.audit_row();

drop trigger if exists rate_plans_audit on public.rate_plans;
create trigger rate_plans_audit
  after insert or update or delete on public.rate_plans
  for each row execute function public.audit_row();

drop trigger if exists profiles_audit on public.profiles;
create trigger profiles_audit
  after insert or update or delete on public.profiles
  for each row execute function public.audit_row();

-- -----------------------------------------------------------------------------
-- Realtime: expose inquiries inserts/updates to the staff dashboard (A12:
-- no email notifications in v1; reception watches Realtime).
--
-- Supabase Realtime applies RLS to INSERT and UPDATE events but CANNOT
-- RLS-filter DELETE events. This is deliberate here: no DELETE policy exists
-- at all (A6: no hard deletes; privacy deletion happens manually in the SQL
-- Editor by the owner), so no guest row is ever deleted by the application
-- and a broadcast DELETE is not a concern.
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'inquiries'
     ) then
    alter publication supabase_realtime add table public.inquiries;
  end if;
end
$$;
