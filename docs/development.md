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

## Tests

Tests live in `apps/web/src/test/` and cover:

- **Routing & SEO:** `app-routing.test.tsx`, `page-head.test.ts`, `seo.test.ts`
- **Content & Booking:** `hotel-content.test.ts`, `booking-rules.test.ts`, `whatsapp.test.ts`
- **i18n & UI:** `i18n.test.ts`, `site-menu.test.tsx`, `styles.test.ts`

## Verified troubleshooting

- **Lockfile mismatch:** Run `pnpm --dir apps/web install --frozen-lockfile` to reproduce the CI install check and inspect the error before updating the lockfile.
- **Build output:** Local builds generate Nitro output in `apps/web/.output/`. See [Deployment](deployment.md) for hosting details.
