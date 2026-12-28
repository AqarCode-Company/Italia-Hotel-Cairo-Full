# Italia Hotel Cairo Roadmap

## Current focus: public website

- [x] Build the bilingual public hotel website in this TanStack Start project.
- [x] Keep guest pages as file routes and shared site presentation under `apps/web/src/features/hotel-site`.
- [x] Provide the current contact and WhatsApp booking inquiry flows.
- [ ] Continue polishing and verifying the public experience before adding private management workflows.
- [x] Add guest sign-in on the public website with Supabase magic links (and optional Google), plus a protected `/account` page; see [Guest authentication](auth.md).
- [x] Link booking inquiries to guest accounts: `inquiries.user_id`, the `claim_inquiries` function, and the bookings list on `/account`; see [Booking data model](booking-data-model.md).
- [x] Turn `/account` into a guest profile page: `guest_profiles`, the private avatar bucket, five tabs with deep links, booking detail, data export and deletion requests; see [Guest authentication](auth.md).
- [x] Add in-app notifications: the header bell with an unread count, the notifications tab, Realtime delivery, and the documented email seam; see [Notifications](notifications.md).
- [ ] Replace preview images and logo with hotel-owned originals when supplied; the owner confirmed the right to use the current photos on 2026-12-28; the logo is still open.
- [ ] Review public hotel facts and publish only items whose verification status permits visitor-facing display.

## Management dashboard

- [x] Build the dashboard as a separate private application in `apps/dashboard/` with staff roles; see [Dashboard](dashboard.md).
- [x] Keep dashboard routes, credentials, and management-only data out of the public website code.
- [ ] Let the website read prices from the database, so a price is changed in one place.

## Supabase

- [x] Define the data model, authentication needs, and row-level access rules with the project owner.
- [x] Add the inquiry schema, RLS policies, the `submit_inquiry` RPC, and seed data in `supabase/` (see [Supabase setup](supabase-setup.md) and [Booking data model](booking-data-model.md)).
- [x] Apply every migration up to `20261228000200` to the hosted project (`italia-hotel`, West EU / Ireland). Later ones are applied by hand; no automatic deploy from GitHub.
- [x] Connect the dashboard and public website only to the data each needs, through server-side access where appropriate.
- [x] Verify authorization and public-content verification gates before enabling live data.
- [ ] Send one real staff invitation and sign in with the new account.
- [ ] Set up custom SMTP, so that emails reach people outside the Supabase organization; see [Email setup](email-setup.md).
- Secrets never live in this repository; only empty `.env.example` files.

> This repository implements the public website (`apps/web/`) plus the Supabase inquiry schema in `supabase/` and the staff dashboard (`apps/dashboard/`). No secrets live in this repository.
