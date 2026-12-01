# Italia Hotel Cairo

This repository currently implements the **public hotel website only**. It is a bilingual Arabic and English TanStack Start application in `apps/web/`. The dashboard and backend directories are placeholders with README files; neither application is implemented.

## Requirements

- Node.js 22.x (the CI target and version recorded as tested for this project).
- pnpm 12.14.0.

The repository pins pnpm with `packageManager` in the root `package.json`.

## Commands

Run these commands from the repository root:

| Command | Purpose |
| --- | --- |
| `pnpm run setup` | Install the public website dependencies |
| `pnpm run dev` | Start the local development server |
| `pnpm run lint` | Run ESLint |
| `pnpm run test` | Run the unit and component tests once |
| `pnpm run build` | Build the website for production |
| `pnpm run preview` | Preview the production build locally |
| `pnpm --dir apps/web exec tsc --noEmit` | Check TypeScript without emitting files |

## Repository layout

```text
.
├── apps/
│   ├── web/          # Implemented public website
│   └── dashboard/    # Placeholder; README only
├── backend/          # Placeholder; README only
├── docs/             # Project and development documentation
├── .github/          # Read-only CI and contribution templates
├── package.json      # Root scripts forwarded to apps/web
└── vercel.json       # TanStack Start framework declaration
```

## Documentation

- [Documentation index](docs/README.md)
- [Architecture](docs/architecture.md)
- [Development](docs/development.md)
- [Deployment](docs/deployment.md)
- [Content and verification](docs/content-and-verification.md)
- [Roadmap](docs/roadmap.md)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)

## License and content

This repository has no open-source license, and it does not contain a `LICENSE` file. Do not assume that the repository grants permission to reuse its contents. Hotel photos and hotel content belong to their respective owners; usage rights for the current photos have not been confirmed.
