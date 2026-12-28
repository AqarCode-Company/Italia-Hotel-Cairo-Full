# Design

How the public website keeps one look. The values live in code; this page says which one to use.

## Vertical spacing

Every block carries half of the gap above and below it, so any two neighbours sit the same distance apart. The scale is in `apps/web/src/lib/surfaces.ts`.

| Gap | Phones | From 768 px | Comes from |
| --- | ---: | ---: | --- |
| Between two sections | 64 px | 96 px | `sectionSpacing`, used by `<Section>` |
| Last content to the footer | 64 px | 96 px | The section's bottom half plus the footer's top padding |
| Header to a page title | 40 px | 80 px | `pageSpacing`, used by `<Section standalone>` |
| Under the footer | 76 px | 80 px, then 24 px from 1280 px | `floating-clearance.ts`; keeps the last row clear of the fixed buttons |

Rules:

- Use `<Section>` for a section and `<Section standalone>` for a full page. Information pages use `SecondaryLayout`.
- Do not add `py-*`, `mt-*` or `mb-*` to the first or last element of a section. That is how gaps drift apart.
- `<Section muted>` draws its own curved edge. Do not place `SectionDivider` by hand.

## Shared surfaces

Cards, photos and small labels come from `surfaces.ts` (`surface`, `surfaceHover`, `photoSurface`, `eyebrow`). Colours are tokens in `src/styles.css`, with a light and a dark value each; do not write hex colours in components.

## Type

Headings use the display font and body text the body font. The font files are in `public/fonts/`, one per weight and script; `pnpm --dir apps/web run fonts` downloads them again.

## Right to left

Arabic is the default. Use logical classes (`ms-`, `pe-`, `start-`, `text-end`), wrap phone numbers and prices in `LtrValue`, and flip arrows.

## Motion

Reveals go through `useReveal` and `RevealItem`, which become instant when the visitor asks for reduced motion.

## Before a visual change is done

Check Arabic and English, light and dark, on a phone and a desktop width. The `bilingual-ui-check` skill in `.claude/skills/` automates the measurable part.
