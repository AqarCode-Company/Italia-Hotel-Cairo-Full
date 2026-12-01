# Development

## Requirements and setup

Use Node.js 22.x and pnpm 12.14.0. Run setup from the repository root:

```sh
pnpm run setup
```

The root scripts forward to `apps/web/`; the pnpm lockfile is `apps/web/pnpm-lock.yaml`.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm run dev` | Start the Vite development server |
| `pnpm run lint` | Run ESLint |
| `pnpm run test` | Run Vitest once |
| `pnpm run build` | Build the public site |
| `pnpm run preview` | Preview the production build |
| `pnpm --dir apps/web exec tsc --noEmit` | Run TypeScript checking without emitting files |

Tests live in `apps/web/src/test/`. They cover route registration, public-content verification, hotel data and WhatsApp links, booking behavior, menu behavior, and shared site UI.

## Verified troubleshooting

- If the lockfile is out of sync with `apps/web/package.json`, run `pnpm --dir apps/web install --frozen-lockfile` to reproduce the CI install check and inspect the resulting error before changing the lockfile.
- The website build produces Nitro output in `.output/` when run locally. Deployment-specific output is described in [deployment.md](deployment.md).
