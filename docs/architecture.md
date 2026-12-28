# Architecture

## Implemented application

`apps/web/` contains the public hotel website. Its Vite configuration combines TanStack Start, React, Tailwind CSS, and Nitro. `apps/web/src/server.ts` is the server entry and delegates requests to the TanStack Start server entry while normalizing catastrophic server-rendering errors.

- **Routes (`apps/web/src/routes/`):** TanStack file routes for guest pages (`/`, `/rooms`, `/rooms/$slug`, `/amenities`, `/location`, `/reviews`, `/faq`, `/contact`), informational/policy routes (`/about`, `/how-to-book`, `/hotel-policies`, `/cancellation`, `/privacy`, `/terms`, `/cookies`, `/legal-notice`, `/accessibility`) via `policyRoute`, and machine-readable endpoints (`robots[.]txt.tsx`, `sitemap[.]xml.tsx`).
- **Presentation (`apps/web/src/features/hotel-site/`):** Shared site shell, context (`site-context.tsx`, `site-context-hooks.ts`), header/navigation, layout (`floating-actions.tsx`, `floating-clearance.ts`, `floating-nav.tsx`, `secondary-layout.tsx`, `site-footer.tsx`), SEO/head/route helpers (`page-head.ts`, `policy-route.tsx`, `seo.ts`, `use-room-price.ts`), reusable components (`container.tsx`, `section.tsx`, `section-heading.tsx`, `reveal.tsx`, `skeleton-image.tsx`, `cookie-consent.tsx`, `ltr-value.tsx`, `unit-card.tsx`, `form-page.tsx`), and page sections (`sections/hero/use-hero-motion.ts`, `sections/home-booking/`, `sections/gallery/use-gallery-marquee.ts`).
- **Shared page styling:** Card, photo and eyebrow styles come from `apps/web/src/lib/surfaces.ts`. A full-width page is a `<Section standalone>` with a level-1 `SectionHeading`; information pages (about, reviews, FAQ, policies) are wrapped in `SecondaryLayout`, which sets their spacing, so sections inside it add none. The spacing scale is described in [Design](design.md). Both put the title at the same height.
- **Data (`apps/web/src/data/`):** Bilingual-safe hotel facts, rooms, amenities, reviews, FAQ, gallery metadata with responsive WebP helpers (`gallery.ts`), and policy mode configuration (`policies.ts`).
- **Internationalization (`apps/web/src/i18n/`):** Split `en` and `ar` JSON namespaces managed via `i18next`, with every namespace loaded before the first render on both server and client, so hydration sees the same text.
- **Shared utilities (`apps/web/src/lib/`):** Booking date/guest rules (`booking-dates.ts`), cookie consent storage (`cookie-consent.ts`), public-content filters (`published.ts`), sitemap generation (`sitemap.ts`), structured JSON-LD data (`structured-data.ts`), and WhatsApp link builders (`whatsapp.ts`).

> `apps/web/src/routeTree.gen.ts` is generated automatically from route files. Do not edit it manually.

## Other parts

- **`apps/dashboard/`** is a separate Next.js app for staff, with its own lockfile and Vercel project. See [Dashboard](dashboard.md).
- **`supabase/`** holds the schema both apps use. Neither app imports code from the other; the database is the only thing they share. See [Booking data model](booking-data-model.md).
- **`backend/`** is reserved and holds no code.
