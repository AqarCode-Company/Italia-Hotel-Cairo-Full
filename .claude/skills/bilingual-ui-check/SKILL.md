---
name: bilingual-ui-check
description: Use when a change touches anything visitors see in apps/web (components, sections, routes, CSS, translation JSON, i18n loading) or when checking Arabic/RTL, dark mode, mobile width, hydration errors, or raw translation keys on the Italia Hotel site.
---

# Bilingual UI check

Unit tests load every translation up front, but the browser build loads only
some, so a page can pass all tests and still show raw keys. Check the
production build in a browser.

## Run it

From the repository root:

```bash
pnpm run build
PORT=4317 HOST=127.0.0.1 node apps/web/.output/server/index.mjs
```

Leave the server running in the background, then in another command:

```bash
node .claude/skills/bilingual-ui-check/scripts/check-ui.cjs http://127.0.0.1:4317 /tmp/ui-shots / /rooms /faq
```

List the routes you changed; with none, it covers the main pages. It tries
every combination of ar/en, light/dark, and 360/1440 px. Stop the server after.

It reports wrong `lang`/direction, sideways scrolling, untranslated keys,
controls cut off by the screen edge, broken images, script errors, and HTTP
errors. If a fault may predate your change, compare with a build of `main`, and
report it separately instead of dropping it.

## Then look at the screenshots

Open at least Arabic mobile and one dark screenshot per changed page. The
script cannot see:

- one-word raw keys (`title`, `subtitle`) shown as text
- arrows and chevrons pointing the wrong way in RTL
- phone numbers, prices or dates reordered in Arabic (use `LtrValue`)
- text over photos that is hard to read
- open menus, dialogs, date pickers and form errors; open these yourself

## Common causes

| Symptom | Where to look |
| --- | --- |
| Raw keys in the browser, correct in "view source" | The namespace is in neither `src/i18n/inline-resources.ts` nor `DEFERRED_LOADERS` in `src/i18n/index.ts`. A new namespace needs one of them as well as `resources.ts` |
| React error 418 | Server and client rendered different markup; run `pnpm run dev` and read the diff in the console |
| Wrong language on first paint | A `useTranslation` call without `{ lng: locale }`; use `useSiteCopy` |
| Layout wrong only in Arabic | `left`/`right`, `ml-`/`mr-` classes; use `start`/`end`, `ms-`/`me-` |

The script covers `apps/web`. The dashboard needs a staff login, so check it by hand.
