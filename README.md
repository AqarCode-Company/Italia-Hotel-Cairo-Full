<div align="center">

# Italia Hotel Cairo

**The bilingual (Arabic & English) website, staff dashboard and database schema of Italia Hotel Cairo.**

![TanStack Start](https://img.shields.io/badge/TanStack_Start-1.168-0ea5e9?style=flat-square)
![React](https://img.shields.io/badge/React-19.2-61dafb?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-12.14.0-f69220?style=flat-square&logo=pnpm&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=flat-square&logo=node.js&logoColor=white)

</div>

---

## Overview

- **Public website** (`apps/web/`): rooms, prices, booking requests, guest accounts and notifications.
- **Staff dashboard** (`apps/dashboard/`): inquiries, rooms, rates, reports, media, Wi-Fi, staff and the audit log.
- **Database** (`supabase/`): schema, access rules and functions, applied by hand by the owner.

`backend/` is reserved and holds no code.

### Highlights

- **Bilingual & Bidirectional (`ar` / `en`)** — Split i18next JSON namespaces with automatic RTL/LTR layout switching and parity tests.
- **Verification-Gated Content** — Hotel facts in `apps/web/src/data/` carry a verification status (`verified`, `owner`, `unconfirmed`); unconfirmed claims are withheld from visitor-facing output.
- **SSR & File-Based Routing** — Powered by TanStack Start, TanStack Router, and Nitro, including dynamic `/robots.txt` and `/sitemap.xml` endpoints.
- **Modern UI & Motion** — Responsive floating-pill header, Framer Motion transitions, WhatsApp booking inquiry flow, and light/dark theme switching with View Transitions.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Framework** | TanStack Start, TanStack Router, React 19, TypeScript |
| **Styling & UI** | Tailwind CSS v4, Radix UI, Vaul, Lucide Icons, Framer Motion |
| **i18n** | `i18next`, `react-i18next` (`en` & `ar` namespaces) |
| **Build & Server** | Vite 8, Nitro |
| **Quality** | ESLint, Prettier, Vitest, Testing Library |

---

## Quick Start

**Requirements:** Node.js `22.x` and `pnpm@12.14.0` (pinned via `packageManager` in root `package.json`).

```sh
pnpm run setup
pnpm run dev
```

### Root Scripts

Scripts without `:dashboard` run in `apps/web/`:

| Command | Description |
| --- | --- |
| `pnpm run setup` | Install dependencies for `apps/web` |
| `pnpm run dev` | Start the Vite development server |
| `pnpm run lint` | Run ESLint across `apps/web` |
| `pnpm run format` | Format files with Prettier |
| `pnpm run test` | Run the Vitest test suite once |
| `pnpm run build` | Build client and Nitro SSR output |
| `pnpm run preview` | Preview the production build locally |
| `pnpm --dir apps/web exec tsc --noEmit` | Run TypeScript typechecking |
| `pnpm run verify` | Lint, typecheck, test and build `apps/web` |
| `pnpm run dev:dashboard` | Start the dashboard on port 3001 |
| `pnpm run lint:dashboard`, `build:dashboard` | Lint or build the dashboard |

---

## Repository Structure

```text
.
├── apps/
│   ├── web/               # Public hotel website (TanStack Start + Vite + Nitro)
│   └── dashboard/         # Staff dashboard (Next.js)
├── supabase/              # Database schema, access rules and seed data
├── backend/               # Reserved; no code
├── docs/                  # Canonical project documentation
├── .github/               # CI, code owners, issue forms and PR template
├── AGENTS.md              # Repository engineering guardrails
├── CHANGELOG.md           # Notable changes
├── CODE_OF_CONDUCT.md     # Rules for taking part
├── CONTRIBUTING.md        # Branch, commit, and PR workflow
├── SECURITY.md            # Vulnerability reporting policy
├── SUPPORT.md             # Where to ask for what
├── package.json           # Root workspace scripts forwarded to apps/web
└── pnpm-workspace.yaml    # App list, so Vercel deploys only what changed
```

---

## Documentation

The [documentation index](docs/README.md) is the canonical map for all project guides:

| Document | Focus |
| --- | --- |
| [Architecture](docs/architecture.md) | App structure, file routes, SSR entry, and app boundaries |
| [Development](docs/development.md) | Environment setup, test suites, and troubleshooting |
| [Content & Verification](docs/content-and-verification.md) | Fact verification statuses (`verified`, `owner`, `unconfirmed`) and photo rights |
| [Internationalization](docs/i18n.md) | Split i18next namespaces and parity guards |
| [Deployment](docs/deployment.md) | Vercel + Nitro build setup and owner-verified settings |
| [Design](docs/design.md) | Spacing scale, shared surfaces, RTL and motion |
| [Images](docs/images.md) | Photo files and how to add or remove one |
| [Operations](docs/operations.md) | Failed Supabase checks, rollback, Wi-Fi changes |
| [Roadmap](docs/roadmap.md) | What is done and what is left |
| [Contributing](CONTRIBUTING.md) | Branch naming, commit prefixes, and PR checklist |
| [Security](SECURITY.md) | Private vulnerability reporting guidance |
| [Agent Rules](AGENTS.md) | Engineering constraints and pre-proposal verification |

---

## License & Content

This repository has no open-source license and does not contain a `LICENSE` file. Do not assume permission to reuse its contents. Hotel photos and hotel content belong to their respective owners; the hotel owner confirmed the right to use the photos on this site, not reuse by others.
