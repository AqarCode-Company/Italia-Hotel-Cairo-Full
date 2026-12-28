## Project architecture

- Keep app-specific source and configuration under `apps/web/`; root package scripts forward to that app. The staff dashboard in `apps/dashboard/` is a separate Next.js app. Supabase migrations live in `supabase/migrations/` (applied manually by the owner); `backend/` stays a placeholder while Supabase covers the workflow.
- Keep guest pages as TanStack file routes and shared presentation in `apps/web/src/features/hotel-site`, so direct URLs and shared navigation remain consistent.
- Keep bilingual hotel facts in `apps/web/src/data/` and gate visitor-facing output by verification status, so unconfirmed claims never become public facts.
- Resolve the visitor locale on the server from `?lang`, then the `italia-locale` cookie, and keep that cookie in sync from the client. Always pass `{ lng: locale }` to `useTranslation`/`useSiteCopy`; the i18next singleton is initialized once and cannot follow per-request SSR locales.
- Keep credentials and environment files out of the repository and public browser code.
- Do not edit `apps/web/src/routeTree.gen.ts` by hand; the router generates it from route files.
- Keep project documentation in `docs/`; use `docs/README.md` as its index and canonical map.
- Keep section spacing on the shared scale (`docs/design.md`) and photos to the file sizes in `docs/images.md`; delete files, exports and translations that a change leaves unused (`pnpm --dir apps/web run knip`).
- Before any visual change (a component, section, page or style), read `docs/design.md` and load the `bilingual-ui-check` skill. Also load these skills where they are installed: `frontend-design` for new layouts, `design-system` for shared components, `accessibility-review` for contrast, focus and forms. Where they disagree with `docs/design.md`, the document wins. Tell any agent you hand UI work to do the same.
- Reuse the shared components and `apps/web/src/lib/surfaces.ts`. When a page needs a new look, change the shared part or its variants, not one page.
- Before proposing application changes, run `pnpm run lint`, `pnpm run test`, and `pnpm run build` from the repository root, plus `pnpm --dir apps/web exec tsc --noEmit`.
- Project skills live in `.claude/skills/`: `supabase-migration` for database work, `bilingual-ui-check` for visible changes in `apps/web`, and `hotel-content` for facts and copy.
