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

Additional app-level scripts inside `apps/web/package.json` include `build:dev`, `test:watch`, and `knip`. ESLint enforces `@typescript-eslint/no-unused-vars` as an error.

## Environment variables (apps/web)

`apps/web/.env.example` lists the Supabase variables with empty values. Copy it to `apps/web/.env.local` (git-ignored) and fill the values from the Supabase dashboard (Settings > API Keys):

- `VITE_SUPABASE_URL` — the project URL.
- `VITE_SUPABASE_PUBLISHABLE_KEY` — the `sb_publishable_...` key; safe for the browser because every table is behind RLS.

Only `VITE_`-prefixed variables reach client code (`import.meta.env`). The secret key is never a `VITE_*` variable and never appears in this app. The site must build and work with both variables unset: the booking form then falls back to the WhatsApp-only flow. See [Supabase setup](supabase-setup.md).

## Tests

Tests live in `apps/web/src/test/` and cover:

- **Routing & SEO:** `app-routing.test.tsx`, `page-head.test.ts`, `seo.test.ts`
- **Content & Booking:** `hotel-content.test.ts`, `booking-rules.test.ts`, `whatsapp.test.ts`
- **i18n & UI:** `i18n.test.ts`, `site-menu.test.tsx`, `styles.test.ts`

## Verified troubleshooting

- **Lockfile mismatch:** Run `pnpm --dir apps/web install --frozen-lockfile` to reproduce the CI install check and inspect the error before updating the lockfile.
- **Build output:** Local builds generate Nitro output in `apps/web/.output/`. See [Deployment](deployment.md) for hosting details.
