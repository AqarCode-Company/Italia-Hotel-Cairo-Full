# Contributing

The public website is the only implemented application. Keep changes within the existing app structure and do not describe or add future backend or dashboard behavior as if it exists.

## Setup

Use Node.js 22.x and pnpm 12.14.0. From the repository root, install dependencies and start the site with:

```sh
pnpm run setup
pnpm run dev
```

## Branches and commits

Use a short, descriptive branch name. Existing commit subjects use these prefixes: `feat:`, `fix:`, `refactor:`, and `docs:`. Choose the prefix that describes the change and keep the subject concise.

## Before opening a pull request

Run these checks from the repository root:

```sh
pnpm run lint
pnpm --dir apps/web exec tsc --noEmit
pnpm run test
pnpm run build
```

Include screenshots for visible layout or interaction changes. Do not include secrets, local environment files, or credentials in a change.

## Hotel content

Keep hotel facts in `apps/web/src/data/` and preserve their verification status. Facts with status `unconfirmed` must not appear in visitor-facing output; publish a fact only after it is confirmed and marked `verified` or `owner`. Include the source or confirmation context in the pull request when changing public hotel facts.
