# Italia Hotel Cairo Roadmap

## Current focus: public website

- [x] Build the bilingual public hotel website in this TanStack Start project.
- [x] Keep guest pages as file routes and shared site presentation under `apps/web/src/features/hotel-site`.
- [x] Provide the current contact and WhatsApp booking inquiry flows.
- [ ] Continue polishing and verifying the public experience before adding private management workflows.
- [ ] Replace preview images and logo with hotel-owned originals when supplied; usage rights for current photos are unconfirmed.
- [ ] Review public hotel facts and publish only items whose verification status permits visitor-facing display.

## Later: management dashboard

- [ ] Define staff roles, workflows, and the exact hotel content that staff need to manage.
- [ ] Build the dashboard as a separate private application in `apps/dashboard/` with authenticated access.
- [ ] Keep dashboard routes, credentials, and management-only data out of the public website code.

## Later: Supabase backend

- [ ] Define the data model, authentication needs, and row-level access rules with the project owner.
- [ ] Keep schema changes and secrets out of this repository until backend requirements and access rules are defined.
- [ ] Connect the dashboard and public website only to the data each needs, through server-side access where appropriate.
- [ ] Verify authorization and public-content verification gates before enabling live data.

> This repository currently implements only the public website (`apps/web/`). Keep it focused on that scope until dashboard workflows and backend policies are defined.
