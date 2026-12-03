-- =============================================================================
-- Migration 7: Security & FK index fixes from Supabase advisors
-- Additive and idempotent.
-- =============================================================================

-- 1. Fix mutable search_path on public.generate_reference_code()
create or replace function public.generate_reference_code()
returns text
language sql
set search_path = ''
as $$
  select 'IHC-'
    || pg_catalog.to_char(pg_catalog.now() at time zone 'Africa/Cairo', 'YYMMDD')
    || '-'
    || pg_catalog.substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + pg_catalog.floor(pg_catalog.random() * 31)::int, 1)
    || pg_catalog.substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + pg_catalog.floor(pg_catalog.random() * 31)::int, 1)
    || pg_catalog.substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + pg_catalog.floor(pg_catalog.random() * 31)::int, 1)
    || pg_catalog.substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', 1 + pg_catalog.floor(pg_catalog.random() * 31)::int, 1);
$$;

-- 2. Revoke RPC execute from anon & authenticated on internal/trigger SECURITY DEFINER functions
revoke execute on function public.log_inquiry_changes() from public, anon, authenticated;
revoke execute on function public.audit_row() from public, anon, authenticated;

do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    execute 'revoke execute on function public.rls_auto_enable() from public, anon, authenticated';
  end if;
end
$$;

-- 3. Explicit deny-all RLS policy on public.inquiry_rate_limits (silences rls_enabled_no_policy)
drop policy if exists inquiry_rate_limits_deny_all on public.inquiry_rate_limits;
create policy inquiry_rate_limits_deny_all
  on public.inquiry_rate_limits
  for all
  to anon, authenticated
  using (false)
  with check (false);

-- 4. Covering index for inquiries_created_by_fkey
create index if not exists inquiries_created_by_idx
  on public.inquiries (created_by)
  where created_by is not null;
