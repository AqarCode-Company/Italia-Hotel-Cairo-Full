# Italia Hotel Cairo roadmap

## Current focus: public website

- [x] Build the bilingual public hotel website in the existing Lovable-connected TanStack Start project.
- [x] Keep guest pages as file routes and shared site presentation under `src/features/hotel-site`.
- [x] Provide the current contact and WhatsApp booking inquiry flows.
- [ ] Continue polishing and verifying the public experience before adding private management workflows.
- [ ] Replace preview images and logo with hotel-owned originals when supplied; usage rights for current photos are unconfirmed.
- [ ] Review public hotel facts and publish only items whose verification status permits visitor-facing display.

## Later: management dashboard

- [ ] Define staff roles, workflows, and the exact hotel content that staff need to manage.
- [ ] Build the dashboard as a separate private application with authenticated access.
- [ ] Keep dashboard routes, credentials, and management-only data out of the public website bundle.

## Later: Supabase backend

- [ ] Define the data model, authentication needs, and row-level access rules with the project owner in Lovable.
- [ ] Have Lovable manage database schema changes and secrets; do not create or edit migrations in this repository.
- [ ] Connect the dashboard and public website only to the data each needs, through server-side access where appropriate.
- [ ] Verify authorization and public-content verification gates before enabling live data.

## Target shape

The product is expected to have three separately scoped parts: this public website, a private management dashboard, and a Supabase backend service. This repository currently contains only the public website. Keep it focused on that role until dashboard workflows and backend policies are defined and ready to implement.
