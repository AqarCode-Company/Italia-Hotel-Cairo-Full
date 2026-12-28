# Italia Hotel Cairo — public website

The bilingual guest website: TanStack Start, React 19, Tailwind CSS v4 and Nitro, deployed on Vercel.

```sh
cp .env.example .env.local   # optional; the site works without Supabase
pnpm install
pnpm run dev
```

## Where things live

| Path | Holds |
| --- | --- |
| `src/routes/` | One file per page. `routeTree.gen.ts` is generated; do not edit it |
| `src/features/hotel-site/` | Page sections, header, footer and shared components |
| `src/features/account/`, `src/features/auth/` | Guest account and sign-in |
| `src/data/` | Hotel facts, prices and photos, each with a verification status |
| `src/i18n/ar/`, `src/i18n/en/` | All wording, with the same keys in both languages |
| `src/lib/` | Shared logic without UI |
| `src/test/` | Vitest tests |
| `public/images/` | Photos; see [Images](../../docs/images.md) |

## Scripts

| Command | Purpose |
| --- | --- |
| `pnpm run lint`, `typecheck`, `test`, `build` | The checks CI runs |
| `pnpm run knip` | Find unused files, exports and packages |
| `pnpm run images` | Make the smaller sizes of each photo |
| `pnpm run fonts` | Download the fonts again and rewrite `src/fonts.css` |

More: [Architecture](../../docs/architecture.md), [Design](../../docs/design.md), [Internationalization](../../docs/i18n.md).
