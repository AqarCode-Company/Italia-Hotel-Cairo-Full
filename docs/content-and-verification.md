# Content and verification

## Hotel facts

Hotel facts are stored in `apps/web/src/data/` as values with a verification status: `verified`, `owner`, or `unconfirmed`. `apps/web/src/data/types.ts` defines these statuses and `publicValue()` withholds `unconfirmed` values. `apps/web/src/lib/published.ts` filters rooms and amenities by their verified status; FAQ data has its own verified-only filter in `apps/web/src/data/faq.ts`.

When adding or correcting a fact, edit the relevant data file, keep its Arabic and English values aligned where applicable, and record its status accurately. Use `verified` when supported by a source and `owner` when confirmed by the hotel owner. Do not mark a claim publishable while it is still unconfirmed. Preserve the publication filters when changing visitor-facing sections, route metadata, or structured data.

Rate categories and their owner-provided amounts live independently in `apps/web/src/data/rates.ts`; do not map them onto individual room types until the hotel confirms that mapping. Team names live in `apps/web/src/data/team.ts`; public display is controlled separately by `showTeam` in `apps/web/src/data/policies.ts` because owner confirmation of the names does not yet include permission for live publication.

## Photos

The roadmap records that usage rights for the current preview photos and logo are unconfirmed. New WhatsApp photos selected for room and reception contexts are named by their visible subject in `apps/web/public/images/`; visual selection does not itself confirm usage rights. Before describing any photo or logo as cleared for publication, confirm its source and permission.
