# Supabase migrations

Schema source of truth for the inquiry backend. The project itself (`italia-hotel`, West EU / Ireland `eu-west-1`) already exists; the SQL here is applied manually by the owner.

## Apply order

Run in the Supabase SQL Editor, in this exact order (each file name is prefixed with its sequence):

1. `migrations/20261202000100_core_schema.sql` — tables, helpers, indexes.
2. `migrations/20261202000200_rls_policies.sql` — RLS, policies, grants.
3. `migrations/20261202000300_submit_inquiry.sql` — the public submission RPC.
4. `migrations/20261202000400_triggers_audit_realtime.sql` — history/audit triggers, Realtime.
5. The remaining files in name order; [Supabase setup](../docs/supabase-setup.md) lists them all. The latest is `migrations/20261228000200_cleanup_rooms_and_grants.sql`.

Then optionally `seed.sql` (the five rooms and three rate plans; no guest data, no users).

Keep automatic migration deploy from the GitHub integration **off** unless you choose to switch to the Supabase CLI (`db push`) later. Do not add CI workflows that push migrations.

## Rules

- No secrets in this repository: no project URL with credentials, no API keys, no `.env` files. Only the empty `.env.example` files in `apps/web` and `apps/dashboard` exist.
- The secret key is needed only by the dashboard, for staff invitations, and is used server-side only; never in `VITE_*` or `NEXT_PUBLIC_*` variables.
- Every further schema change lands here as a new timestamped migration file, never as a dashboard-table-editor change.
- See `docs/supabase-setup.md` for the full owner walkthrough and `docs/booking-data-model.md` for the data model.
