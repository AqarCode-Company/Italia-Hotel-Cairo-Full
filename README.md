# Italia Hotel Cairo — Public Website

This Lovable-connected TanStack Start project is the **public-facing hotel website**. It owns guest pages, bilingual hotel content, navigation, and the current contact/booking inquiry flow.

## Application boundaries

The intended product has three parts, delivered in stages:

1. **Public website (this project):** guest-facing pages and public hotel information.
2. **Management dashboard (future app):** private staff tools for maintaining hotel content and handling operational workflows.
3. **Supabase backend (future service):** database, authentication, access policies, and server-side data access shared by the public website and dashboard where needed.

Only the public website is implemented in this repository today. Keep its guest routes in TanStack file routes and shared presentation in `src/features/hotel-site`. Bilingual hotel facts belong in `src/data/`; visitor-facing facts must remain gated by verification status. The website currently uses local content and WhatsApp/contact inquiry flows; it does not yet read or write Supabase data.

The dashboard and Supabase integration should be introduced when their workflows and access rules are ready. Keep private management screens and credentials out of public routes and browser code. This project is connected to Lovable: database schema changes and secrets are managed there, and pushed commits sync back to the editor. See [AGENTS.md](AGENTS.md) for the repository-specific rules.

## Development

Requires Node.js and npm.

```sh
npm install
npm run dev
```

Other available commands:

```sh
npm run lint
npm test
npm run build
```

Continue editing in the [Lovable project](https://lovable.dev/projects/2f39360d-e3f5-48df-aa64-93d7068062b3) or work locally and push changes to the connected branch.
