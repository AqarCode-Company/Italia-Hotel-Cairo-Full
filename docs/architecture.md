# Architecture

## Implemented application

`apps/web/` contains the public hotel website. Its Vite configuration combines TanStack Start, React, Tailwind CSS, and Nitro. `apps/web/src/server.ts` is the server entry and delegates requests to the TanStack Start server entry while normalizing catastrophic server-rendering errors.

- **Routes (`apps/web/src/routes/`):** TanStack file routes for guest pages (`/`, `/rooms`, `/rooms/$slug`, `/amenities`, `/gallery`, `/location`, `/reviews`, `/faq`, `/contact`), informational/policy routes (`/about`, `/how-to-book`, `/hotel-policies`, `/cancellation`, `/privacy`, `/terms`, `/cookies`, `/legal-notice`, `/accessibility`), and machine-readable endpoints (`robots[.]txt.tsx`, `sitemap[.]xml.tsx`).
- **Presentation (`apps/web/src/features/hotel-site/`):** Shared site shell, header/navigation, layout, SEO/head helpers, and page sections.
- **Data (`apps/web/src/data/`):** Bilingual-safe hotel facts, rooms, amenities, reviews, FAQ, gallery metadata, and policy mode configuration (`policies.ts`).
- **Internationalization (`apps/web/src/i18n/`):** Split `en` and `ar` JSON namespaces managed via `i18next`.
- **Shared utilities (`apps/web/src/lib/`):** Public-content filters (`published.ts`), sitemap generation (`sitemap.ts`), structured JSON-LD data (`structured-data.ts`), and WhatsApp link builders (`whatsapp.ts`).

> `apps/web/src/routeTree.gen.ts` is generated automatically from route files. Do not edit it manually.

## Future boundaries

`apps/dashboard/` and `backend/` currently contain placeholder `README.md` files only. Dashboard workflows and backend schemas, authentication, and access policies are not implemented here; define those requirements before building either part.
