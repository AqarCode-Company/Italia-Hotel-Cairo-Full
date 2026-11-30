# Italia Hotel Cairo

This repository is organized for three separately scoped parts:

- `apps/web/` — the current public hotel website.
- `apps/dashboard/` — a future private management application; README only for now.
- `backend/` — a future Supabase service; README only for now.

The public website is a TanStack Start app with React 19, Tailwind CSS, and English/Arabic content. Guest routes remain TanStack file routes, shared presentation lives in `apps/web/src/features/hotel-site`, and visitor-facing hotel facts must pass their verification gate.

## Development

Requires pnpm. Install the web app dependencies once from the repository root, then run its development server:

```sh
pnpm run setup
pnpm run dev
```

The root package forwards these commands into `apps/web/`. The pnpm lockfile is kept in that app.

Other commands from the root:

```sh
pnpm run lint
pnpm run test
pnpm run build
pnpm run preview
```

See [roadmap.md](roadmap.md) for staged plans and [AGENTS.md](AGENTS.md) for repository architecture rules.
