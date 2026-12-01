# Deployment

## Repository configuration

The root `vercel.json` declares the `tanstack-start` framework. The Vite configuration registers Nitro, and the local `pnpm run build` command produces a Nitro build in `apps/web/.output/`.

This repository does not establish the settings of a connected Vercel project. The repository owner must verify the Vercel Root Directory, configured Node.js version, and production domain in the Vercel project settings. Do not infer that a successful local build proves a deployment is live.

## Local build

From the repository root:

```sh
pnpm run build
```

The local build output is ignored by Git. Vercel selects its deployment output when building in its environment; this repository does not set a static `outputDirectory`.
