---
name: hotel-content
description: Use when adding, correcting, or publishing Italia Hotel facts or copy (prices, rooms, contact numbers, check-in times, policies, FAQ, team, photos, Arabic or English text), or when preparing the public site to go live.
---

# Hotel content

Every public claim needs a source. Never raise a status to make something
appear on the site.

| Status        | Use when                          |
| ------------- | --------------------------------- |
| `verified`    | a source you can name supports it |
| `owner`       | the hotel owner confirmed it      |
| `unconfirmed` | anything else; it stays hidden    |

If the user gives a new fact without saying who confirmed it, ask. Record owner
statements and open questions in `docs/owner-decisions.md`, with the date.

## Where a change goes

| Change                            | Edit                                                               |
| --------------------------------- | ------------------------------------------------------------------ |
| Address, phones, times, distances | `apps/web/src/data/hotel.ts`                                       |
| Prices                            | `apps/web/src/data/rates.ts` **and** the database (below)          |
| Rooms                             | `rooms.ts` (specifications), `room-categories.ts` (the five units) |
| FAQ, policies, team, photos       | the matching file in `apps/web/src/data/`                          |
| Any wording                       | the same key in `apps/web/src/i18n/ar/` and `en/`                  |

Facts are often repeated in wording. Search both languages for the old value,
including Arabic digits and spelled-out forms:

```bash
grep -rnE "1500|1,500|١٥٠٠" apps/web/src supabase docs
```

**Prices live in two places.** The website reads `rates.ts`; staff see and edit
`public.rate_plans` in the dashboard, and neither updates the other. After a
price change, tell the user to change it in the dashboard too. The migrations use
`on conflict do nothing`, so editing seed values changes nothing on a live database.

## Rules

- Read facts through `publicValue()` or `publicFact()` everywhere visitors or
  search engines see them, including page metadata and `structured-data.ts`.
- Arabic copy is Egyptian colloquial. Match the neighbouring strings.
- `hotel-content.test.ts` pins confirmed values. Update an expectation only for
  a fact the owner changed, and say so in the pull request.
- The owner confirmed the rights to the hotel and city photos on 2026-12-28. The logo, guest photos and any new photo still need their own confirmation.

Finish with `pnpm run test`, then the `bilingual-ui-check` skill on the pages affected.

## Policy pages

They show confirmed items only. A `draft(...)` item in `data/policies.ts` is a
question the hotel has not answered: it stays hidden, with no placeholder. To
publish it, add its `value` in both languages, change it to `confirmed(...)`, and
move the question in `docs/owner-decisions.md` to the recorded statements.
Staff names stay hidden (`showTeam`) until the hotel allows them to be published.
