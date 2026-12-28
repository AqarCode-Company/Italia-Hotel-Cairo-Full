# Content and verification

## Hotel facts

Hotel facts are stored in `apps/web/src/data/` as values with a verification status: `verified`, `owner`, or `unconfirmed`. `apps/web/src/data/types.ts` defines these statuses and `publicValue()` withholds `unconfirmed` values. `apps/web/src/lib/published.ts` filters rooms and amenities by their verified status; FAQ data has its own verified-only filter in `apps/web/src/data/faq.ts`.

When adding or correcting a fact, edit the relevant data file, keep its Arabic and English values aligned where applicable, and record its status accurately. Use `verified` when supported by a source and `owner` when confirmed by the hotel owner. Do not mark a claim publishable while it is still unconfirmed. Preserve the publication filters when changing visitor-facing sections, route metadata, or structured data.

Rate categories and their owner-provided amounts live independently in `apps/web/src/data/rates.ts`; do not map them onto individual room types until the hotel confirms that mapping. Team names live in `apps/web/src/data/team.ts`; public display is controlled separately by `showTeam` in `apps/web/src/data/policies.ts` because owner confirmation of the names does not yet include permission for live publication.

## Photos

The roadmap records that usage rights for the current preview photos and logo are unconfirmed. New WhatsApp photos selected for room and reception contexts are named by their visible subject in `apps/web/public/images/`; visual selection does not itself confirm usage rights. Before describing any photo or logo as cleared for publication, confirm its source and permission.

Each photo's `kind` says what it shows, and a room may only use photos of its own kind (`room-categories.test.ts` checks this). The home page gallery is in `gallery.ts`, the extra photos of each room in `room-photos.ts`, and the order per room in `room-categories.ts`.

The hotel's WhatsApp photos show four different rooms. They were matched on 2026-12-28 by what is visible in them:

| Room | What identifies it | Beds in the photos |
| --- | --- | --- |
| `double-1` | Black and white abstract painting, patterned grey rug (a shaggy one in an older set), balcony door. The wide photo shows its marble-look bathroom, and the balcony photo has the same plant and chairs | One wide bed |
| `double-2` | Buddha painting with a red branch. The key tag in the uncropped photo reads 502 | Two separate beds |
| `single-1` | Buddha painting with bamboo leaves, decorative fireplace. The bathroom photo also shows the painting | One wide bed |
| `triple-1` | Red flower painting in three panels, also in Expedia's photo of the triple room | One wide bed and two single beds |

Still **for the owner to confirm**:

- `single-2` has no photos. It borrows those of `single-1`, and the site says so. Add its own keys in `room-categories.ts` when they arrive.
- That the room with the fireplace is sold as a single, and which double is number 1.
- `room-vanity`: its room is not identified, so no room uses it.
- `breakfast`: that it was taken at the hotel; guests report breakfast served in the room.
- `building`: that it is number 45; some guest reviews dispute the photo.

`nile-cruise` and `cairo-skyline` show the city, not hotel facilities; other hotels are visible in both.

Left out of the received room photos: near duplicates, photos with a person or a guest's belongings, and a grey bathroom that no other photo ties to a room. Room keys were cropped out.

The Wi-Fi QR code in `guest-06` was painted over in every size on 2026-12-28. Check new photos for codes, passwords and documents before adding them. Guest photos also need each guest's permission.
