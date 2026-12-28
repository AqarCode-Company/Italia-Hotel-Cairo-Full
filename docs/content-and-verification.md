# Content and verification

## Hotel facts

Hotel facts are stored in `apps/web/src/data/` as values with a verification status: `verified`, `owner`, or `unconfirmed`. `apps/web/src/data/types.ts` defines these statuses and `publicValue()` withholds `unconfirmed` values. `apps/web/src/lib/published.ts` filters rooms and amenities by their verified status; FAQ data has its own verified-only filter in `apps/web/src/data/faq.ts`.

When adding or correcting a fact, edit the relevant data file, keep its Arabic and English values aligned where applicable, and record its status accurately. Use `verified` when supported by a source and `owner` when confirmed by the hotel owner. Do not mark a claim publishable while it is still unconfirmed. Preserve the publication filters when changing visitor-facing sections, route metadata, or structured data.

Rate categories and their owner-provided amounts live independently in `apps/web/src/data/rates.ts`; do not map them onto individual room types until the hotel confirms that mapping. Team names live in `apps/web/src/data/team.ts`; public display is controlled separately by `showTeam` in `apps/web/src/data/policies.ts` because owner confirmation of the names does not yet include permission for live publication.

## Photos

The roadmap records that usage rights for the current preview photos and logo are unconfirmed. New WhatsApp photos selected for room and reception contexts are named by their visible subject in `apps/web/public/images/`; visual selection does not itself confirm usage rights. Before describing any photo or logo as cleared for publication, confirm its source and permission.

Each photo's `kind` in `gallery.ts` says what it shows, and a room may only use photos of its own kind (`room-categories.test.ts` checks this). Assignments made on 2026-12-28 from what is visible in the pictures:

| Key                                     | Shows                                               | Evidence                                                                                            |
| --------------------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `double-balcony`, `double-balcony-desk` | One double room with a balcony and private bathroom | Same rug and bedspread; the desk mirror reflects the balcony                                        |
| `double-two-beds`                       | A room with two separate beds                       | Two beds; the wall art differs from every other room. Booking.com lists a two-bed room for 2 adults |
| `triple`                                | The triple room                                     | One wide bed and two single beds; Expedia's triple room photo has the same flower painting          |
| `room-single`                           | Offered as the single room                          | **Owner to confirm**: it is one room with a wide bed                                                |
| `room-vanity`, `bathroom`               | Room details                                        | **Owner to confirm** which rooms they belong to; not shown under any category                       |
| `breakfast`                             | A laid breakfast table                              | **Owner to confirm** it was taken at the hotel; guests report breakfast served in the room          |
| `building`                              | Corner building                                     | **Owner to confirm** it is number 45; some guest reviews dispute the building photo                 |
| `nile-cruise`, `cairo-skyline`          | The city                                            | Not hotel facilities; other hotels are visible in both                                              |

The Wi-Fi QR code in `guest-06` was painted over in every size on 2026-12-28. Check new photos for codes, passwords and documents before adding them. Guest photos also need each guest's permission.
