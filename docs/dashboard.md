# Dashboard

The staff dashboard (`apps/dashboard`) is a Next.js 16 app with Supabase email/password authentication, role-aware navigation (reception and admin), dark mode, and Arabic/English RTL. It is a separate Vercel project from the public site.

## Pages

| Page | Who | Purpose |
| --- | --- | --- |
| Overview | All staff | Counts of new and contacted inquiries and today's arrivals |
| Inquiries | All staff | List, filter, open and update booking inquiries |
| Reports | All staff | Inquiry summary for a period |
| Rooms, Rates | Admin | Room availability and photos; prices |
| Wi-Fi | Admin | The network shown to guests during a confirmed stay |
| Media | Admin | Uploaded hotel photos |
| Staff | Admin | Invite staff and set roles |
| Audit log | Admin | Who changed what |

Admin pages are also checked on the server; reception users are redirected to Overview. There is no sign-up.

An invited person opens the link in the email, sets a password on `/accept-invite`, and then signs in normally. This needs `SUPABASE_SECRET_KEY` from the same Supabase project, and the page's address in the Supabase redirect list. See [Email setup](email-setup.md).

The public website reads its prices from `apps/web/src/data/rates.ts`, not from the dashboard. Change a price in both places.

## Running locally

See [Development guide](development.md#dashboard-appsdashboard).

## Stack

- Next.js 16 (App Router, Turbopack, `proxy.ts` for session refresh)
- `@supabase/ssr` 0.12.7 — cookie-based sessions with `getClaims()` for server auth
- Tailwind CSS v4 — same design tokens as `apps/web`
- `next-themes` — `data-theme` attribute, matches the public site
- Dictionary-based i18n (Arabic default, English toggle)
