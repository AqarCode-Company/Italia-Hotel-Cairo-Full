-- =============================================================================
-- Migration 9: Server-side inquiry report aggregation RPC
-- SECURITY INVOKER so existing RLS policies on public.inquiries apply.
-- =============================================================================

create or replace function public.get_inquiry_report_summary(
  p_from date,
  p_to date
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  with filtered as (
    select
      status,
      source,
      to_char(created_at at time zone 'UTC', 'YYYY-MM-DD') as day,
      coalesce(nationality_group, 'unknown') as nationality_group,
      case
        when check_in is not null and check_out is not null and check_out > check_in
          then (check_out - check_in)
        else 0
      end as nights
    from public.inquiries
    where created_at >= p_from::timestamptz
      and created_at <= (p_to::text || 'T23:59:59Z')::timestamptz
  ),
  status_agg as (
    select status, count(*)::int as count
    from filtered
    group by status
  ),
  source_agg as (
    select source, count(*)::int as count
    from filtered
    group by source
  ),
  day_agg as (
    select day as date, count(*)::int as count
    from filtered
    group by day
    order by day asc
  ),
  nationality_agg as (
    select nationality_group as "group", count(*)::int as count
    from filtered
    group by nationality_group
  ),
  totals as (
    select
      count(*)::int as total_inquiries,
      coalesce(sum(nights), 0)::int as total_nights
    from filtered
  )
  select jsonb_build_object(
    'byStatus', coalesce((select jsonb_agg(jsonb_build_object('status', status, 'count', count)) from status_agg), '[]'::jsonb),
    'bySource', coalesce((select jsonb_agg(jsonb_build_object('source', source, 'count', count)) from source_agg), '[]'::jsonb),
    'byDay', coalesce((select jsonb_agg(jsonb_build_object('date', date, 'count', count) order by date asc) from day_agg), '[]'::jsonb),
    'byNationality', coalesce((select jsonb_agg(jsonb_build_object('group', "group", 'count', count)) from nationality_agg), '[]'::jsonb),
    'totalNights', (select total_nights from totals),
    'totalInquiries', (select total_inquiries from totals)
  );
$$;

revoke all on function public.get_inquiry_report_summary(date, date) from public, anon;
grant execute on function public.get_inquiry_report_summary(date, date) to authenticated;
