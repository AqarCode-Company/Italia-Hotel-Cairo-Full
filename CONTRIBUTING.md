# Contributing

The public website is in `apps/web/` and the staff dashboard in `apps/dashboard/`. The Supabase schema lives in `supabase/migrations/` (applied manually by the owner; never add credentials there). Keep changes within the existing app structure.

## Setup

Follow [Development](docs/development.md) for Node.js/pnpm requirements, local setup, and available scripts.

## Branches and commits

Use a short, descriptive branch name. Use standard commit prefixes (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`) with a concise subject.

## Before opening a pull request

Run these checks from the repository root (matching `.github/pull_request_template.md`):

```sh
pnpm run lint
pnpm --dir apps/web exec tsc --noEmit
pnpm run test
pnpm run build
```

For dashboard changes also run `pnpm run lint:dashboard`, `pnpm --dir apps/dashboard exec tsc --noEmit`, `pnpm --dir apps/dashboard run test` and `pnpm run build:dashboard`.

Add a line to [the changelog](CHANGELOG.md) for a change that visitors, staff or the owner would notice. Follow [Design](docs/design.md) for spacing and [Images](docs/images.md) for photos.

Include screenshots for visible layout or interaction changes, and never commit secrets, credentials, or local environment files.

## Hotel content

GitHub adds labels to a pull request from the files it changes, and `bug` or `enhancement` from a `fix/` or `feat/` branch name. The rules are in `.github/labeler.yml`.

Keep hotel facts in `apps/web/src/data/` and preserve their verification status as documented in [Content and verification](docs/content-and-verification.md). Facts marked `unconfirmed` must not appear in visitor-facing output. Include the source or owner confirmation context in the pull request when updating public hotel facts.
