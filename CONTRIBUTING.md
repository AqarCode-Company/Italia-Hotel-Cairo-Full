# Contributing

The public website in `apps/web/` is the implemented application. The staff dashboard in `apps/dashboard/` has its Next.js scaffold (auth, shell, placeholder pages) and receives inquiry features in later stages. The Supabase schema lives in `supabase/migrations/` (applied manually by the owner; never add credentials there). Keep changes within the existing app structure.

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

Include screenshots for visible layout or interaction changes, and never commit secrets, credentials, or local environment files.

## Hotel content

Keep hotel facts in `apps/web/src/data/` and preserve their verification status as documented in [Content and verification](docs/content-and-verification.md). Facts marked `unconfirmed` must not appear in visitor-facing output. Include the source or owner confirmation context in the pull request when updating public hotel facts.
