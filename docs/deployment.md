# Deployment

## Repository configuration

`apps/web/vercel.json` declares the `tanstack-start` framework, the `/gallery` redirect and cache headers. It sits in the app folder because Vercel reads it from the project's Root Directory. The Vite configuration registers Nitro, and the local `pnpm run build` command produces a Nitro build in `apps/web/.output/`.

This repository does not establish the settings of a connected Vercel project. The repository owner must verify the Vercel Root Directory, configured Node.js version, and production domain in the Vercel project settings. Do not infer that a successful local build proves a deployment is live.

## One commit, one deployment

The repository serves two Vercel projects: `apps/web` and `apps/dashboard`. The backend is Supabase and has no Vercel project; its migrations are applied by hand.

- **Skipping (saves the daily limit).** `pnpm-workspace.yaml` lists the apps, so Vercel can skip a project whose folder did not change, without creating a deployment. `supabase` and `docs` are packages of their own for the same reason: a change there affects no app. In each Vercel project, **Settings → Build and Deployment → Root Directory → Skip deployment** must be on.
- **Fallback (saves build time only).** A change to a root file such as `README.md` still counts as a change to every app. `ignoreCommand` in each app's `vercel.json` then cancels the build when that app's folder is unchanged. Vercel still counts a cancelled build towards the daily limit.

`ignoreCommand` compares with the last successful deployment of the branch. It builds when there is none, and on a manual redeploy of the same commit, which is needed after changing environment variables.

Do not add a dependency from one app to another without declaring it in `package.json`: Vercel would skip an app that needs a new build.

Each app keeps its own lockfile. Run installs with `pnpm --dir apps/<app> install`.

## Local build

From the repository root:

```sh
pnpm run build
```

The local build output is ignored by Git. Vercel selects its deployment output when building in its environment; this repository does not set a static `outputDirectory`.
