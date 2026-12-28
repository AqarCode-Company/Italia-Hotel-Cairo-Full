<div align="center">

# Italia Hotel Cairo

**Bilingual (Arabic & English) public website for Italia Hotel Cairo — built with TanStack Start, React 19, and Tailwind CSS v4.**

![TanStack Start](https://img.shields.io/badge/TanStack_Start-1.168-0ea5e9?style=flat-square)
![React](https://img.shields.io/badge/React-19.2-61dafb?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06b6d4?style=flat-square&logo=tailwindcss&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-12.14.0-f69220?style=flat-square&logo=pnpm&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=flat-square&logo=node.js&logoColor=white)

</div>

---

## Overview

This repository currently implements the **public hotel website** in `apps/web/`.  
`apps/dashboard/` and `backend/` are intentionally reserved placeholders (README only) until staff workflows, schemas, and access rules are defined.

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

All root scripts forward to `apps/web/`:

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

---

## Repository Structure

```text
.
├── apps/
│   ├── web/               # Public hotel website (TanStack Start + Vite + Nitro)
│   └── dashboard/         # Future management dashboard (placeholder README)
├── backend/               # Future Supabase backend (placeholder README)
├── docs/                  # Canonical project documentation
├── .github/               # CI workflow and PR template
├── AGENTS.md              # Repository engineering guardrails
├── CONTRIBUTING.md        # Branch, commit, and PR workflow
├── SECURITY.md            # Vulnerability reporting policy
├── package.json           # Root workspace scripts forwarded to apps/web
└── pnpm-workspace.yaml    # App list, so Vercel deploys only what changed
```

---

## Documentation

The [documentation index](docs/README.md) is the canonical map for all project guides:

| Document | Focus |
| --- | --- |
| [Architecture](docs/architecture.md) | App structure, file routes, SSR entry, and future boundaries |
| [Development](docs/development.md) | Environment setup, test suites, and troubleshooting |
| [Content & Verification](docs/content-and-verification.md) | Fact verification statuses (`verified`, `owner`, `unconfirmed`) and photo rights |
| [Internationalization](docs/i18n.md) | Split i18next namespaces, key counts, and parity guards |
| [Deployment](docs/deployment.md) | Vercel + Nitro build setup and owner-verified settings |
| [Roadmap](docs/roadmap.md) | Current public site milestones and future dashboard/backend phases |
| [Contributing](CONTRIBUTING.md) | Branch naming, commit prefixes, and PR checklist |
| [Security](SECURITY.md) | Private vulnerability reporting guidance |
| [Agent Rules](AGENTS.md) | Engineering constraints and pre-proposal verification |

---

## License & Content

This repository has no open-source license and does not contain a `LICENSE` file. Do not assume permission to reuse its contents. Hotel photos and hotel content belong to their respective owners; usage rights for the current preview photos have not been confirmed.
