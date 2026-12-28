# Images

Photos live in `apps/web/public/images/`, grouped by place, and are listed in `src/data/gallery.ts`, `src/data/room-photos.ts` and `src/data/guest-photos.ts`. Permission to publish is a separate question: see [Content and verification](content-and-verification.md#photos).

## Files per photo

| File | Used for |
| --- | --- |
| `name.webp` | The photo itself, up to 1920 px wide, and the largest size offered |
| `name-1080.webp` | Tablets and small laptops; only when the photo is wider than 1100 px |
| `name-640.webp` | Phones; only when the photo is wider than 640 px |
| `name-thumb.webp` | Thumbnails |

Keep no other copies. `photoSrcSet` in `gallery.ts` offers exactly these files, and a test checks that they exist and that no extra ones do.

## Add or replace a photo

1. Look at it closely. Cover QR codes, passwords, documents, screens and room keys. A photo with a recognizable guest needs that guest's permission. Git history is public and permanent, so do this before the first commit.
2. Put the JPG or PNG in the right folder, named by what it shows.
3. Run `pnpm --dir apps/web run images`, then delete the JPG or PNG. The script also compresses the smaller copies of older photos again: restore those files and keep only the new ones.
4. Add the entry to `gallery.ts` (home page gallery), `guest-photos.ts` (guest gallery; every photo after the seventh waits its turn) or `room-photos.ts` (a room's own page, then its key in `room-categories.ts`) with its real width, and its alt text in `src/i18n/ar/gallery.json` and `en/gallery.json`.
5. Run `pnpm run test`.

To remove a photo, delete its entry, its alt text and all of its files.
