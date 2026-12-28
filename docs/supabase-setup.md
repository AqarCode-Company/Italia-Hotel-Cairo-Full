# Supabase setup (owner walkthrough)

The Supabase project **already exists**: `italia-hotel`, region **West EU (Ireland, eu-west-1)**, Nano tier. Do not create a new project or change the region. The GitHub repository is already linked in the Supabase dashboard.

## 1. Keys you need now

In the Supabase dashboard go to **Settings > API Keys**:

- **Project URL** — shown under **Settings > Data API** / project settings.
- **Publishable key** — starts with `sb_publishable_`. Safe for browser code because every table is behind RLS.

The dashboard also needs the **secret key** (prefix `sb_secret_`) to send staff invitations. Save it in Vercel as `SUPABASE_SECRET_KEY` on the dashboard project, for Production and Preview, then redeploy. It must live only in server environment variables — never in the repo, never in chat, and never in a `VITE_*` or `NEXT_PUBLIC_*` variable. A secret key is rejected by Supabase when used from a browser (HTTP 401), but that is a safety net, not permission: it never ships to a browser.

If a secret key ever leaks: rotate it immediately from **Settings > API Keys** (rotate/roll the key), then update the server environment variables. Rotation is instant; the old key stops working.

The legacy `anon` and `service_role` JWT keys (they start with `eyJ`) are deprecated and will be retired in early 2027. Any guide showing a key starting with `eyJ` is using the old keys — ignore it and use the publishable/secret key pair instead.

## 2. Auth settings

### Guest sign-in on the public website

The public site (`apps/web`) uses Supabase Auth with **magic links** (and optionally Google) only. There is no email/password form on the public site.

1. Leave **Allow new users to sign up** **ON**. Magic-link sign-up needs it so a first-time guest can create an account by requesting a link. Do not disable it to lock the public site; staff are locked out of management data by the `public.profiles` row check, not by the sign-up switch.
2. Set the **Site URL** to the production website URL and add these **Redirect URLs**:
   - `https://<production-web-domain>/auth/callback`
   - `http://localhost:3000/auth/callback` (and any other local dev port you use)
   - `http://localhost:5173/auth/callback` if you run `vite dev` on its default port
3. The dashboard uses the same Supabase project and account model. A guest account is not staff: dashboard access requires a matching row in `public.profiles` with an allowed role. Never treat "has a Supabase user" as "is staff".
4. Google is optional. Enable the Google provider in **Authentication > Providers** first, then set `VITE_AUTH_GOOGLE_ENABLED=true` in `apps/web`. Until then the button stays hidden.

### Staff accounts and email

1. Create staff accounts as before (Authentication > Users, or the admin flow) and add their `public.profiles` row. Only an admin can insert further profiles, because of the `profiles_insert_admin` policy.
2. Configure **custom SMTP** before production (Authentication > Emails). The built-in mail service is rate limited (about 2 messages per hour), which is not enough for magic links, password resets, and invitations. Custom SMTP is an owner task.

## 3. Apply the migrations

Keep the GitHub integration's **automatic migration deploy OFF** (if its check fails on GitHub, see [Operations](operations.md)). Apply the SQL manually, in order, in **SQL Editor**:

1. `supabase/migrations/20261202000100_core_schema.sql`
2. `supabase/migrations/20261202000200_rls_policies.sql`
3. `supabase/migrations/20261202000300_submit_inquiry.sql`
4. `supabase/migrations/20261202000400_triggers_audit_realtime.sql`
5. `supabase/migrations/20261202000500_rooms_categories_availability.sql`
6. `supabase/migrations/20261203000100_postgres_indexes_and_rls_perf.sql`
7. `supabase/migrations/20261203000200_security_and_fk_index_fixes.sql`
8. `supabase/migrations/20261203000300_storage_hotel_media.sql`
9. `supabase/migrations/20261203000400_report_summary_rpc.sql`
10. `supabase/migrations/20261205000100_guest_inquiry_accounts.sql` (Stage 2 guest booking accounts)
11. `supabase/migrations/20261206000100_guest_profile.sql` (Stage 3 guest profile, avatars, export and deletion requests; the eleventh file)
12. `supabase/migrations/20261207000100_notifications.sql` (in-app notifications for guest accounts; the twelfth file)
13. `supabase/migrations/20261228000100_guest_wifi.sql` (Wi-Fi details for guests during a confirmed stay; the thirteenth file)
14. `supabase/migrations/20261228000200_cleanup_rooms_and_grants.sql` (removes the four duplicate room types and tightens grants; the fourteenth file)
15. `supabase/seed.sql` (the five rooms and three rate plans; no guest data)

Each run should end with "Success. No rows returned". If a run fails, stop and read the error — do not re-run partially applied files blindly (they are idempotent, but read the error first). Later you may switch to the Supabase CLI (`supabase db push`) if you prefer; then the same files are used.

## 4. Create the first admin

1. **Authentication > Users > Add user** — create your own account (email + secure password, "Auto Confirm" on).
2. Copy the new user's UID from the user list.
3. In the SQL Editor run, replacing `<ADMIN_USER_UUID>` with that UID:

```sql
insert into public.profiles (id, full_name, role)
values ('<ADMIN_USER_UUID>', 'Owner', 'admin');
```

Only an admin can insert further profiles (reception staff), because of the `profiles_insert_admin` policy.

## 5. Environment variables per app

Empty `.env.example` files exist in both apps; copy to `.env.local` (never committed — it is git-ignored) and fill values:

| App | Variable | Value |
| --- | --- | --- |
| `apps/web` | `VITE_SUPABASE_URL` | Project URL |
| `apps/web` | `VITE_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` key |
| `apps/web` | `VITE_AUTH_GOOGLE_ENABLED` | `true` only after the Google provider is enabled; hides the button otherwise |
| `apps/dashboard` | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `apps/dashboard` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` key |
| Dashboard, server only | `SUPABASE_SECRET_KEY` | `sb_secret_...` key — deployment env, never the repo |

Rules: the secret key never appears in client code, chat, screenshots, or any `VITE_*`/`NEXT_PUBLIC_*` variable. The public site must keep working when these variables are empty or Supabase is down — the site content is file-based.

## 6. What this stage did NOT test

There is no database in the authoring environment, so nothing here was executed against real Postgres. After applying the migrations, run the **Manual test script** in [booking-data-model.md](booking-data-model.md#manual-test-script) — it verifies the RPC, rate limiting, anon lockout, reception limits, and the status history.
