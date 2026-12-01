# Architecture

## Implemented application

`apps/web/` contains the public hotel website. Its Vite configuration combines TanStack Start, React, Tailwind CSS, and Nitro. `apps/web/src/server.ts` is the server entry and delegates requests to the TanStack Start server entry while normalizing catastrophic server-rendering errors.

Guest pages are TanStack file routes in `apps/web/src/routes/`; the shared site shell and presentation live under `apps/web/src/features/hotel-site/`. Bilingual messages are in `apps/web/src/i18n/`, while hotel facts and gallery metadata are in `apps/web/src/data/`. Shared helpers, including public-content filters and structured data generation, are in `apps/web/src/lib/`.

The `/robots.txt` and `/sitemap.xml` endpoints are implemented by `apps/web/src/routes/robots[.]txt.tsx` and `apps/web/src/routes/sitemap[.]xml.tsx`. The sitemap uses the published-room helper when listing room pages.

`apps/web/src/routeTree.gen.ts` is generated from route files. Do not edit it manually. Add or change route files and allow the router tooling to regenerate the tree.

## Future boundaries

`apps/dashboard/` and `backend/` currently contain README placeholders only. Dashboard workflows and backend schemas, authentication, and access policies are not implemented here; define those requirements before building either part.
