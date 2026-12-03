# Dashboard

The staff dashboard (`apps/dashboard`) is a Next.js 16 app with Supabase email/password authentication, role-aware navigation (reception and admin), dark mode, and Arabic/English RTL. It is a separate Vercel project from the public site.

## Current state (Stage 3)

- Login page (email + password, no sign-up)
- App shell: collapsible sidebar (desktop), drawer (mobile), topbar, theme toggle, locale toggle
- Overview page (greeting, no mock data)
- Placeholder pages for Inquiries, Rooms, Rates, Staff, Audit Log
- Server-side role guard: admin-only pages redirect reception users to Overview

## Running locally

See [Development guide](development.md#dashboard-appsdashboard).

## Stack

- Next.js 16 (App Router, Turbopack, `proxy.ts` for session refresh)
- `@supabase/ssr` 0.12.7 — cookie-based sessions with `getClaims()` for server auth
- Tailwind CSS v4 — same design tokens as `apps/web`
- `next-themes` — `data-theme` attribute, matches the public site
- Dictionary-based i18n (Arabic default, English toggle)
