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
- Separate two sections with tone, not a line: alternate `<Section>` and `<Section muted>`. A muted section draws the curved edge at its top and its bottom, so do not place `SectionDivider` by hand.
- Inside a page, separate blocks with space, a card, or a `rounded-xl bg-muted/50` box. Lines are only for menus, popovers and the parts of a dialog.

## Shared surfaces

Cards, photos and small labels come from `surfaces.ts` (`surface`, `surfaceHover`, `photoSurface`, `eyebrow`). Colours are tokens in `src/styles.css`, with a light and a dark value each; do not write hex colours in components.

## Shapes and sizes

| Element | Style | Notes |
| --- | --- | --- |
| Button | Pill, from `<Button size>` | `default` 44 px, `lg` 48 px for a page's main action, `sm` 36 px for secondary rows. Do not set height, radius or side padding on the call |
| Card, photo | `rounded-2xl` | `surface` or `photoSurface` |
| Room card | `UnitCard` | The rooms page and "Other rooms" |
| Room type card on the home page | `RoomTypeCard` | A tall photo that widens on hover and then shows the room's facts; touch screens always show them |
| Amenities | `AmenityGrid` | Tiles in a grid on the home page and the amenities page, never a list with lines |
| Set of photos | `PhotoCarousel`, `PhotoLightbox` | Swipe or arrows. The full-screen view spans the width on phones and takes the photo's shape on wider screens, so it never shows empty bars |
| Large photo on the home page | `lg:rounded-4xl` | Nowhere else |
| Box inside a card, popover | `rounded-xl` | |
| Chosen tab, filter or type | `selectedPill` | Gold stays for actions |
| Form field | `rounded-md`, 44 px | Use `Input`, `Textarea`, `ListboxSelect`, `DatePicker` inside `FormField`; they share `fieldControl` |
| Shadow | `shadow-soft`, `shadow-lift`, `shadow-gold` | At rest, floating, main action |

## Colour and contrast

Text needs 4.5:1 against its background, and field borders 3:1, in both themes. `primary` and `brand-gold` are darker in the light theme for that reason. Do not fade text with an opacity (`text-muted-foreground/60`).

## Type

One size per level: page and section titles 36/48 px through `<SectionHeading>`, form titles 30 px, card titles 24 px, small text 12 px at least. No negative letter spacing on headings; it breaks Arabic letters apart.

Headings use the display font and body text the body font. The font files are in `public/fonts/`, one per weight and script; `pnpm --dir apps/web run fonts` downloads them again.

## Wording

Arabic is Egyptian colloquial on every page, sign-in and errors included; policies keep a plain formal tone. An action keeps one name from button to message.

## Right to left

Arabic is the default. Use logical classes (`ms-`, `pe-`, `start-`, `text-end`), wrap phone numbers and prices in `LtrValue`, and flip arrows.

## Motion

Reveals go through `useReveal` and `RevealItem`, which become instant when the visitor asks for reduced motion.

Only the guest photos change by themselves: every five seconds one side of `GuestGallery` fades to photos that are not on show, while the centre stays. It rests off screen, skips the photo being pointed at, has a pause button, and starts paused under reduced motion. Anything else that moves by itself needs the same.

## Before a visual change is done

Check Arabic and English, light and dark, on a phone and a desktop width. The `bilingual-ui-check` skill in `.claude/skills/` automates the measurable part, contrast included, and `src/test/styles.test.ts` refuses the shapes above when they are written by hand.
