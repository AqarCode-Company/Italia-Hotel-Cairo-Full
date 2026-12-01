# Content and verification

## Hotel facts

Hotel facts are stored in `apps/web/src/data/` as values with a verification status: `verified`, `owner`, or `unconfirmed`. `apps/web/src/data/types.ts` defines these statuses and `publicValue()` withholds `unconfirmed` values. `apps/web/src/lib/published.ts` filters rooms and amenities by their verified status; FAQ data has its own verified-only filter in `apps/web/src/data/faq.ts`.

When adding or correcting a fact, edit the relevant data file, keep its Arabic and English values aligned where applicable, and record its status accurately. Use `verified` when supported by a source and `owner` when confirmed by the hotel owner. Do not mark a claim publishable while it is still unconfirmed. Preserve the publication filters when changing visitor-facing sections, route metadata, or structured data.

## Photos

The roadmap records that usage rights for the current preview photos and logo are unconfirmed. Before adding or replacing a public hotel image, confirm that the hotel owner supplied it or that its usage permission is established, and record the source and status with the asset. Do not describe current image rights as confirmed until they have been checked.
