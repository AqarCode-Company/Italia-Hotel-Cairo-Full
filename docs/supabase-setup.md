# Supabase setup (owner walkthrough)

The Supabase project **already exists**: `italia-hotel`, region **West EU (Ireland, eu-west-1)**, Nano tier. Do not create a new project or change the region. The GitHub repository is already linked in the Supabase dashboard.

## 1. Keys you need now

In the Supabase dashboard go to **Settings > API Keys**:

- **Project URL** — shown under **Settings > Data API** / project settings.
- **Publishable key** — starts with `sb_publishable_`. Safe for browser code because every table is behind RLS.

Do **not** create the secret key yet. The secret key (prefix `sb_secret_`) is needed only in Stage 5 for server-side code, and it must then live only in server environment variables — never in the repo, never in chat, and never in a `VITE_*` or `NEXT_PUBLIC_*` variable. A secret key is rejected by Supabase when used from a browser (HTTP 401), but that is a safety net, not permission: it never ships to a browser.

If a secret key ever leaks: rotate it immediately from **Settings > API Keys** (rotate/roll the key), then update the server environment variables. Rotation is instant; the old key stops working.

The legacy `anon` and `service_role` JWT keys (they start with `eyJ`) are deprecated and will be retired in early 2027. Any guide showing a key starting with `eyJ` is using the old keys — ignore it and use the publishable/secret key pair instead.

## 2. Auth settings (before creating staff)

In **Authentication > Providers** and **Authentication > URL Configuration**:

1. Turn **off** "Allow new users to sign up". Only you create staff accounts; nobody can self-register.
2. Set the **Site URL** (the production URL) and allowed redirect URLs. For now only the dashboard URL will be relevant (a Vercel project on `apps/dashboard`, created in a later stage).
3. Configure **custom SMTP** before production (Authentication > Emails). The built-in mail service is rate limited (about 2 messages per hour), which is not enough for password resets and invitations. Custom SMTP is an owner task; until then keep staff on passwords you set directly when adding users.

## 3. Apply the migrations

Keep the GitHub integration's **automatic migration deploy OFF**. Apply the SQL manually, in order, in **SQL Editor**:

1. `supabase/migrations/20261202000100_core_schema.sql`
2. `supabase/migrations/20261202000200_rls_policies.sql`
3. `supabase/migrations/20261202000300_submit_inquiry.sql`
4. `supabase/migrations/20261202000400_triggers_audit_realtime.sql`
5. `supabase/seed.sql` (rooms and rate plans only; no guest data)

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
| `apps/dashboard` | `NEXT_PUBLIC_SUPABASE_URL` | Project URL |
| `apps/dashboard` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_...` key |
| (Stage 5, server-only) | `SUPABASE_SECRET_KEY` | `sb_secret_...` key — deployment env, never the repo |

Rules: the secret key never appears in client code, chat, screenshots, or any `VITE_*`/`NEXT_PUBLIC_*` variable. The public site must keep working when these variables are empty or Supabase is down — the site content is file-based.

## 6. What this stage did NOT test

There is no database in the authoring environment, so nothing here was executed against real Postgres. After applying the migrations, run the **Manual test script** in [booking-data-model.md](booking-data-model.md#manual-test-script) — it verifies the RPC, rate limiting, anon lockout, reception limits, and the status history.
