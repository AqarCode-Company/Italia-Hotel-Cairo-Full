## Project architecture

- Keep app-specific source and configuration under `apps/web/`; root package scripts forward to that app. `apps/dashboard/` and `backend/` are placeholders until their workflows and access rules are defined.
- Keep guest pages as TanStack file routes and shared presentation in `apps/web/src/features/hotel-site`, so direct URLs and shared navigation remain consistent.
- Keep bilingual hotel facts in `apps/web/src/data/` and gate visitor-facing output by verification status, so unconfirmed claims never become public facts.
- Keep credentials and environment files out of the repository and public browser bundle.
