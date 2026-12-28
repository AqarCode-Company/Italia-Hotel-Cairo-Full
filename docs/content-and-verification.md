# Content and verification

## Hotel facts

Hotel facts are stored in `apps/web/src/data/` as values with a verification status: `verified`, `owner`, or `unconfirmed`. `apps/web/src/data/types.ts` defines these statuses and `publicValue()` withholds `unconfirmed` values. `apps/web/src/lib/published.ts` filters rooms and amenities by their verified status; FAQ data has its own verified-only filter in `apps/web/src/data/faq.ts`.

When adding or correcting a fact, edit the relevant data file, keep its Arabic and English values aligned where applicable, and record its status accurately. Use `verified` when supported by a source and `owner` when confirmed by the hotel owner. Do not mark a claim publishable while it is still unconfirmed. Preserve the publication filters when changing visitor-facing sections, route metadata, or structured data.

Rate categories and their owner-provided amounts live independently in `apps/web/src/data/rates.ts`; do not map them onto individual room types until the hotel confirms that mapping. Team names live in `apps/web/src/data/team.ts`; public display is controlled separately by `showTeam` in `apps/web/src/data/policies.ts` because owner confirmation of the names does not yet include permission for live publication.

## Photos

The owner confirmed on 2026-12-28 that the hotel may publish the photos on the site, so `gallery.ts` and `room-photos.ts` record `rights: "owner"`. The logo was not part of that answer and stays `unconfirmed`. Confirm the source and permission of any photo added later.

Each photo's `kind` says what it shows, and a room may only use photos of its own kind (`room-categories.test.ts` checks this). The home page gallery is in `gallery.ts`, the extra photos of each room in `room-photos.ts`, and the order per room in `room-categories.ts`.

The hotel's photos show four different rooms. They were matched on 2026-12-28 by what is visible in them:

| Room | What identifies it | Beds in the photos |
| --- | --- | --- |
| `double-1` | Black and white abstract painting, patterned grey rug (a shaggy one in an older set), balcony door. The wide photo shows its marble-look bathroom, and the balcony photo has the same plant and chairs | One wide bed |
| `double-2` | Buddha painting with a red branch. The key tag in the uncropped photo reads 502 | Two separate beds |
| `single-1` | Buddha painting with bamboo leaves, decorative fireplace. The bathroom photo also shows the painting | One wide bed |
| `triple-1` | Red flower painting in three panels, also in Expedia's photo of the triple room | One wide bed and two single beds |

The hotel's own Booking.com, Trip.com and Expedia listings were compared photo by photo on 2026-12-28. They file photos under up to seven room types, but show the same four rooms:

- The fireplace room is filed as a single: "Economy Single Room" on Booking.com and "Deluxe Single Room" on Trip.com. Booking.com also sells it as a "Deluxe King Room" for two.
- `double-1` is Booking.com's "Deluxe Double Room with Balcony". Its rug and bedspread changed by December 2026; `double-balcony-overview` and `balcony` show it as it is now.
- `double-2` is Booking.com's "Double Room". `two-beds-bathroom` is filed under that type only.
- `single-overview`, `single-evening`, `balcony` and `two-beds-bathroom` come from Booking.com, `double-balcony-overview` from Expedia.
- Not used: a white room with two beds, a dark floor and a wavy mirror, and white bathrooms with a water heater. They do not match the hotel's other rooms.

Still **for the owner to confirm**:

- `single-2` has no photos, on the listings either. It borrows those of `single-1`, and the site says so. Add its own keys in `room-categories.ts` when they arrive.
- Which double is number 1. The listings do not number their rooms; the site gives 1 to the balcony room.
- `room-vanity`: its room is not identified, so no room uses it.
- `breakfast`: that it was taken at the hotel; guests report breakfast served in the room.
- `building`: that it is number 45; some guest reviews dispute the photo.

`nile-cruise` and `cairo-skyline` show the city, not hotel facilities; other hotels are visible in both.

Left out of the received room photos: near duplicates, photos with a person or a guest's belongings, and a grey bathroom that no other photo ties to a room. Room keys were cropped out.

The Wi-Fi QR code in `guest-06` was painted over in every size on 2026-12-28. Check new photos for codes, passwords and documents before adding them. Guest photos also need each guest's permission.

`guest-08` to `guest-10` were added on 2026-12-28 from the hotel's own Booking.com gallery (photos 740229757, 775478725 and 775479054). `guest-08` is cropped to leave out the reception desk. Left out: other shots of the guests in `guest-02` and `guest-05`, and photos uploaded by reviewers, which belong to them.
