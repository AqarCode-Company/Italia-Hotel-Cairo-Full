# Development

## Requirements and setup

- **Node.js:** `22.x` (CI target)
- **Package manager:** `pnpm@12.14.0` (pinned in root `package.json`)

Install dependencies from the repository root:

```sh
pnpm run setup
```

Root scripts forward to `apps/web/`; the lockfile is `apps/web/pnpm-lock.yaml`.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Start the Vite development server |
| `pnpm run lint` | Run ESLint |
| `pnpm run format` | Format source files with Prettier |
| `pnpm run test` | Run Vitest once |
| `pnpm run build` | Build client and Nitro SSR output |
| `pnpm run preview` | Preview the production build locally |
| `pnpm --dir apps/web exec tsc --noEmit` | Run TypeScript typechecking (`noUnusedLocals` / `noUnusedParameters` enabled) |
| `pnpm --dir apps/web run knip` | Check for unused files, exports, and dependencies |
| `pnpm --dir apps/web run images` | Make the smaller sizes of each photo; see [Images](images.md) |
| `pnpm --dir apps/web run fonts` | Download the fonts and rewrite `src/fonts.css` |

Additional app-level scripts inside `apps/web/package.json` include `build:dev`, `test:watch`, and `knip`. ESLint enforces `@typescript-eslint/no-unused-vars` as an error.

## Environment variables (apps/web)

`apps/web/.env.example` lists the Supabase variables with empty values. Copy it to `apps/web/.env.local` (git-ignored) and fill the values from the Supabase dashboard (Settings > API Keys):

- `VITE_SUPABASE_URL` — the project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — the `sb_publishable_...` key; safe for the browser because every table is behind RLS.

Only `VITE_`-prefixed variables reach client code (`import.meta.env`). The secret key is never a `VITE_*` variable and never appears in this app. The site must build and work with both variables unset: the booking form then falls back to the WhatsApp-only flow. See [Supabase setup](supabase-setup.md).

## Dashboard (apps/dashboard)

The staff dashboard is a separate Next.js 16 app.

### Setup

```sh
cd apps/dashboard
cp .env.example .env.local   # fill the two NEXT_PUBLIC_ variables
pnpm install
pnpm run dev
```

Or from the repo root: `pnpm run dev:dashboard`.

### Commands

| Command | Purpose |
| --- | --- |
| `pnpm run dev:dashboard` | Start the dashboard dev server (Turbopack) |
| `pnpm run build:dashboard` | Build the dashboard |
| `pnpm run lint:dashboard` | Lint the dashboard |
| `pnpm --dir apps/dashboard exec tsc --noEmit` | Typecheck the dashboard |

### Environment variables (apps/dashboard)

Copy `apps/dashboard/.env.example` to `apps/dashboard/.env.local` and fill:

- `NEXT_PUBLIC_SUPABASE_URL` — the project URL from Supabase Settings > API Keys.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — the `sb_publishable_...` key.

The secret key (`sb_secret_...`) is **not** needed here. It is a server-only key used in later stages and must never appear in a `NEXT_PUBLIC_*` variable or client code.

### Creating staff users

1. Supabase dashboard → Authentication → Users → Add user (email + password, Auto Confirm on).
2. Copy the new user's UUID.
3. Run in the SQL Editor (replace `<UUID>` and `<NAME>` with real values):
   ```sql
   insert into public.profiles (id, full_name, role)
   values ('<UUID>', '<NAME>', 'reception');
   -- or 'admin' for the first administrator
   ```
4. The user can now sign in at `/login`.

### Vercel deployment (dashboard)

The dashboard is a separate Vercel project from the same repo:

- **Root Directory:** `apps/dashboard`
- **Framework preset:** Next.js
- **Environment variables:** add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in Vercel's Production and Preview environment settings.

After deployment, add the dashboard's Vercel domain to Supabase Auth → URL Configuration → Redirect URLs (Supabase dashboard action; not in this repo).

Tests live in `apps/web/src/test/` and cover:

- **Routing & SEO:** `app-routing.test.tsx`, `page-head.test.ts`, `seo.test.ts`
- **Content & Booking:** `hotel-content.test.ts`, `booking-rules.test.ts`, `whatsapp.test.ts`
- **i18n & UI:** `i18n.test.ts`, `site-menu.test.tsx`, `styles.test.ts`

## Verified troubleshooting

- **Lockfile mismatch:** Run `pnpm --dir apps/web install --frozen-lockfile` to reproduce the CI install check and inspect the error before updating the lockfile.
- **Build output:** Local builds generate Nitro output in `apps/web/.output/`. See [Deployment](deployment.md) for hosting details.
