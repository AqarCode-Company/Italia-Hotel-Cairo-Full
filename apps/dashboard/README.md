# Italia Hotel Cairo — Staff Dashboard

Private Next.js 16 dashboard for managing bookings, rooms, rates and guest Wi-Fi.

## Quick start

```sh
cp .env.example .env.local   # fill the two NEXT_PUBLIC_ values
pnpm install
pnpm run dev                 # http://localhost:3001
```

## Environment

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase dashboard → Settings → API Keys → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase dashboard → Settings → API Keys → Publishable key (`sb_publishable_...`) |

The secret key is **not** needed here and must never appear in a `NEXT_PUBLIC_*` variable.

## Roles

| Role | Access |
|---|---|
| `reception` | Overview, Inquiries, Reports |
| `admin` | Everything above, plus Rooms, Rates, Wi-Fi, Media, Staff, Audit log |

## Creating a staff user

1. Supabase → Authentication → Users → **Add user** (email + password, Auto Confirm on)
2. Copy the new user's UUID
3. Run in SQL Editor:
   ```sql
   insert into public.profiles (id, full_name, role)
   values ('<UUID>', 'Staff Name', 'reception');
   ```

See `docs/supabase-setup.md` for the full setup walkthrough.

## Vercel deployment

Separate Vercel project from the same repo:
- **Root Directory:** `apps/dashboard`
- **Framework preset:** Next.js
- Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel environment settings

After deploying, add the Vercel domain to Supabase Auth → URL Configuration → Redirect URLs.

CI lints, type-checks, tests and builds the dashboard on every pull request.
