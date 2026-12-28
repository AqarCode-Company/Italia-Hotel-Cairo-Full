---
name: supabase-migration
description: Use when adding or changing anything under supabase/ in this repository (tables, columns, RLS policies, grants, RPC functions, triggers, storage buckets, seed data), or when reviewing who can read or change bookings, profiles, or prices.
---

# Supabase migrations

The owner applies migrations by hand in the Supabase SQL Editor. Add files and
test them locally; do not apply them to the hosted project, through MCP tools or
the CLI, unless the owner asks for that in this conversation.

## Steps

1. Add a new file `supabase/migrations/<YYYYMMDDhhmmss>_<name>.sql`, later than
   the last one. Existing files may already be live, so never edit them.
2. Make it safe to run twice: `if not exists`, `create or replace`,
   `drop policy if exists` before `create policy`.
3. Add a block to `scripts/access-checks.sql` for each new table, RPC or policy:
   who can use it, and who must not.
4. Run every migration on a throwaway local Postgres:

   ```bash
   bash .claude/skills/supabase-migration/scripts/verify-migrations.sh
   ```

   It needs PostgreSQL server binaries and takes a few seconds. Pass extra
   `.sql` files to run one-off probes after the checks.
5. Update `docs/booking-data-model.md`, and add the file to the apply order in
   `supabase/README.md` and `docs/supabase-setup.md`.
6. Tell the owner which files to apply, in order, and what breaks if the app
   deploys first.

The local run uses stand-ins for `auth`, `storage` and Realtime. It proves SQL
and access rules, not Supabase Auth, Storage or live delivery.

## Access rules

Three kinds of signed-in user share the `authenticated` role: guests, reception
and admins. So "authenticated" never means staff.

- **RLS filters rows, not columns.** A guest who can select their booking row
  can read every column of it through the API, whatever the website selects.
  Keep staff-only values in a staff-only table, or give guests an RPC that
  returns chosen columns.
- **Column grants need a revoke first.** Supabase may already have granted
  everything on a new table, which makes `grant update (col)` alone meaningless:

  ```sql
  revoke all on public.example from anon, authenticated;
  grant select on public.example to authenticated;
  grant update (read_at) on public.example to authenticated;
  ```

- **Functions are callable by default.** Revoke from `public, anon,
  authenticated`, then grant to the roles that need it.
- **`security definer` skips RLS.** Set `search_path = ''`, qualify every name,
  and take the user from `auth.uid()`, never from the payload.
- **Policies:** use `(select public.is_staff())`, `(select public.is_admin())`
  and `(select auth.uid())` so they run once per query.
- **Request headers can be forged.** The first `x-forwarded-for` entry may come
  from the client; do not rely on it alone for limits.
- **Days are Cairo days.** Convert with `at time zone 'Africa/Cairo'` before
  comparing or grouping `timestamptz` values by date.
