# Booking data model

The system records booking **inquiries**, not confirmed bookings (A1): there is no availability calendar and no payment processing in v1. The public site submits through the single RPC `submit_inquiry` (A4); staff read and manage inquiries in the dashboard (later stage) via Supabase Auth + RLS.

Schema lives in `supabase/migrations/` — see [supabase-setup.md](supabase-setup.md) for applying it.

## Tables

| Table | Purpose |
| --- | --- |
| `profiles` | Staff accounts (one per `auth.users` user), role `reception` or `admin`, `is_active` flag. No automatic signup: an admin inserts each profile. |
| `rooms` | Mirror of the public room list (ids equal `apps/web/src/data/rooms.ts`), with `is_bookable` used by the form. Dashboard-only for now (A9). |
| `rate_plans` | The three owner-provided rate categories (single/double/triple, EGP + USD), copied from `apps/web/src/data/rates.ts`. |
| `inquiries` | The core record: guest name, phone and email, dates, guests, room, language, nationality group, arrival time, notes, consent, reference code, status, source, quote. `user_id` is the owning guest account (null for anonymous bookings); `created_by` is the staff member who entered a row. |
| `inquiry_notes` | Staff notes on an inquiry (author is the signed-in staff member). |
| `inquiry_status_history` | One row per status change, written by trigger. |
| `hotel_wifi` | One row with the hotel Wi-Fi name and password (null means open). Admins only; guests read it through `get_my_stay_wifi()`. Changes are audited without the password. |
| `audit_log` | Row-level audit of staff mutations on inquiries, rooms, rate_plans, profiles. Contains personal data (retention decision A13 pending). |
| `inquiry_rate_limits` | Rate-limit counters for `submit_inquiry`; no policies, touched only by the SECURITY DEFINER function. |

## Inquiry status meanings (A2)

| Status | Meaning |
| --- | --- |
| `new` | Just submitted from the web form; nobody acted on it yet. |
| `contacted` | Staff replied on WhatsApp/phone/email. |
| `confirmed` | The stay is agreed; the room is held by the hotel outside this system. |
| `cancelled` | Guest or hotel cancelled. There is no hard delete (A6). |
| `no_show` | Guest did not arrive. |

## Role / permission matrix (A5)

| Action | reception | admin |
| --- | --- | --- |
| Read inquiries | yes | yes |
| Update inquiries (status, quotes, assignment) | yes | yes |
| Add inquiry notes | yes | yes |
| Read rooms / rate plans | yes | yes |
| Insert / update rooms, rate plans | no | yes |
| Read / change the Wi-Fi details | no | yes |
| Insert / update profiles (staff) | no | yes |
| Read audit log | no | yes |
| Delete anything | no | no (A6 — manual SQL Editor only) |

Enforced by RLS policies using `is_staff()` / `is_admin()` (SECURITY DEFINER helpers over `profiles`). The `anon` role has **no table grants at all**; anonymous writes happen only through `submit_inquiry`, which validates and rate-limits everything.

## How `submit_inquiry` works (A4)

`public.submit_inquiry(payload jsonb) returns text` — SECURITY DEFINER, `search_path = ''`:

1. **Honeypot**: a non-empty `website` field returns a fake code of the same format and stores nothing.
2. **Rate limit**: max 5 inserts/hour per client (IP bucket from `x-forwarded-for`, else `unknown`), max 200/hour globally. Excess raises `rate_limited` (errcode P0001).
3. **Validation**: name 2–120 chars; **both** phone and email required on the public path (format-checked; the table constraint stays permissive for staff walk-in/phone rows); both dates present, `check_in` not in the past (Africa/Cairo), `check_out` after `check_in`, stay ≤ 365 nights (technical sanity, not a hotel rule); guests 1–20 (technical sanity bound, not an occupancy rule); language required (`ar`/`en`); nationality group optional (`egyptian`/`foreign`); `room_id` optional but must be a bookable room; notes ≤ 1000; arrival time ≤ 40; `consent` must be `'true'`. Violations raise `invalid_payload:<field>`.
4. **Insert**: `source` forced to `web_form`, `status` `'new'`, consent time/version stored, room label from the payload or the room's English name, and `user_id` set from `auth.uid()` (any `user_id` in the payload is ignored). Retry on reference-code collision up to 5 times.
5. **Returns only the reference code** (format `IHC-YYMMDD-XXXX`, unambiguous alphabet, generated in Africa/Cairo time). Never row data.

## Guest ownership and the claim

- `inquiries.user_id` references `auth.users` and is set only inside `submit_inquiry`. Guests read their own rows through the `inquiries_select_own` policy (`user_id = auth.uid()`); they have no insert, update or delete policy, so a guest can never edit a booking.
- `public.claim_inquiries()` (SECURITY DEFINER, no parameter) runs when a guest opens `/account`. It reads the signed-in user's **confirmed** email from `auth.users`, then attaches unowned inquiries whose `contact_email` matches when trimmed and lowercased. It never overwrites an existing `user_id`, never claims on an unconfirmed address, and returns the number of claimed rows.
- RLS is the boundary for every read: the web app uses the visitor's own session and never a service key. RLS itself is verified by hand in SQL, not faked in vitest.

## Notifications observe, they do not change the booking flow

The booking notification triggers only observe `public.inquiries` (after insert, after a claim sets `user_id`, after a status change). They change nothing in `submit_inquiry` or `claim_inquiries`, which keep their Stage 2 behavior and return values. See [Notifications](notifications.md).

Consent: the form has a mandatory privacy checkbox (A8); `consent_at` and the consent text version (≤ 20 chars identifier) are stored with each inquiry.

## Wi-Fi during a stay

`get_my_stay_wifi()` returns the network name and password to a signed-in guest who owns a confirmed booking, from the check-in day to the check-out day in Cairo time. Otherwise it returns no row. `/account` shows the details with a copy button and a QR code built in the page, so there is no QR image to store or leak.

An admin sets the details in the dashboard, Wi-Fi page. Never put the network password in the repository, a public page or a photo. If the migration is not applied yet, the website shows no card and the dashboard page shows a load error.

## Web integration (Stage 2)

The public site calls the RPC through `@supabase/supabase-js` with the publishable key only:

- `apps/web/src/lib/supabase.ts` — lazy anonymous client from `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`; returns `null` when either is missing; no session persistence; every RPC gets an 8-second abort timeout.
- `apps/web/src/lib/inquiry.ts` — the payload contract (mirror of the SQL), client-side validation (both phone and email required), `submitInquiry(payload, client?)` with error mapping (`rate_limited`, `invalid_payload:<field>`, network) to a result type.
- `apps/web/src/lib/booking-flow.ts` — the single entry point: validate, submit, build the WhatsApp URL (reference code and readable dates included, guest contact details never included). When Auth is configured it submits through the signed-in client so the inquiry carries `user_id`; a failed attempt (expired session, auth or network error) retries once on the anonymous client so a booking is never blocked.
- `apps/web/src/lib/bookings.ts` — `listMyBookings(client)` (only reference code, room, dates, guests, status, created_at; newest first), `claimMyInquiries(client)`, the booking detail lookup by reference, and the `/account` server functions that claim then list under the visitor's session.
- `/account` has four tabs. The bookings tab lists the guest's bookings with translated statuses and links to `/account/bookings/$reference`; the detail route filters by reference under the owner's session, so another guest's reference and a missing reference show the same not-found state. The security tab exports the same `inquiries.user_id` rows through `export_my_account()`. The list is read under the visitor's session, so RLS decides what is returned; the TanStack Query key includes the user id and sign-out clears the client cache.
- Fallback rule: Supabase missing, slow, rate limited, or failing for any reason still gives the visitor the WhatsApp message without a code and no raw error text.
- The WhatsApp message keeps the existing prefix and adds: reference code (when issued), guest name, readable dates (`Intl.DateTimeFormat` on UTC-anchored date-only strings), room, guests, nights, guest category and arrival time. Phone/email are never in the message.
- Entry points: the contact form, the home booking bar (navigates to `/contact` with prefilled query params), and the room "ask" buttons (`/contact?room=<id>`). Plain WhatsApp buttons that carry no booking data stay plain links.

## Deliberately NOT stored

- Payment data of any kind (card numbers, transaction ids). The site does not accept payments.
- ID documents or scans (passport images etc.). Guest identification requirements are an open owner decision.
- Availability or occupancy state. There is no room-calendar of any kind in v1.
- Staff personal data beyond name and auth account.

## Open owner decisions (do not guess these)

- **Retention period (A13)** — suggestion on the table: 12 months; undecided. Affects `inquiries`, `inquiry_notes`, `inquiry_status_history`, `audit_log` (all contain personal data).
- **Notification recipient (A12)** — v1 has no automatic email; reception watches Realtime. A later decision may add email/push.
- **Room names** — `rooms` holds the hotel's five rooms (2 single, 2 double, 1 triple), each linked to its rate plan. The names are proposed.
- **Cancellation / deposit / no-show terms** — partially recorded in `docs/owner-decisions.md`, still incomplete; must not be presented as confirmed policy.

## Manual test script

Run these in the Supabase **SQL Editor** after applying all migrations + seed. There is no database in the authoring environment, so these were not executed there — this is the verification step for you, the owner.

**(a) Valid submission returns a code**

```sql
select public.submit_inquiry(jsonb_build_object(
  'guest_name', 'Test Guest',
  'contact_phone', '+20 100 000 0000',
  'contact_email', 'guest@example.com',
  'check_in', to_char((now() at time zone 'Africa/Cairo')::date + 1, 'YYYY-MM-DD'),
  'check_out', to_char((now() at time zone 'Africa/Cairo')::date + 3, 'YYYY-MM-DD'),
  'guests', '2',
  'language', 'en',
  'consent', 'true',
  'consent_version', 'v1'
));
-- expect: IHC-YYMMDD-XXXX
-- both contact_phone and contact_email are required on the public path
```

**(b) Invalid payloads raise `invalid_payload:<field>`**

```sql
select public.submit_inquiry(jsonb_build_object(
  'guest_name', 'X',                                  -- too short
  'contact_phone', '+20 100 000 0000',
  'check_in', to_char((now() at time zone 'Africa/Cairo')::date + 1, 'YYYY-MM-DD'),
  'check_out', to_char((now() at time zone 'Africa/Cairo')::date + 2, 'YYYY-MM-DD'),
  'guests', '2', 'language', 'en', 'consent', 'true'
));
-- expect: ERROR  P0001  invalid_payload:guest_name
-- repeat with a bad email, a missing consent, a past check_in, an unbookable room_id
-- (mark a room unbookable in the dashboard first) — each must raise invalid_payload:<field>
-- omitting contact_phone raises invalid_payload:contact_phone
-- omitting contact_email raises invalid_payload:contact_email
```

**(c) 6th call within an hour raises `rate_limited`**

```sql
-- run (a) five times, then a sixth time (all within the hour).
-- 6th call must raise: ERROR  P0001  rate_limited
-- Note: in the SQL Editor there is no x-forwarded-for header, so all calls
-- share the 'unknown' bucket. To reset for more testing:
delete from public.inquiry_rate_limits;
```

**(d) anon cannot read inquiries**

```sql
begin;
set local role anon;
select * from public.inquiries;  -- expect: permission denied (or 0 rows)
rollback;

-- direct insert as anon must also fail:
begin;
set local role anon;
insert into public.inquiries (guest_name, contact_phone)
values ('Anon Attempt', '+20 100 000 0000');  -- expect: permission denied
rollback;
```

**(e) reception cannot update rates**

```sql
-- while signed in as a reception staff member in the dashboard, any rate
-- update fails; or simulate with the API as an authenticated user whose
-- profile row has role 'reception':
update public.rate_plans set price_egp = 1 where id = 'single';
-- expect: new row violates row-level security policy for table "rate_plans"
```

**(f) a status change creates a history row**

```sql
-- as an authenticated staff user (dashboard) or, for a quick check, as the
-- owner in the SQL Editor:
update public.inquiries
set status = 'contacted'
where reference_code = '<CODE_FROM_A>';
-- then:
select from_status, to_status, changed_at
from public.inquiry_status_history
order by changed_at desc limit 5;
-- expect: rows ('new' -> 'contacted') plus the initial (null -> 'new') rows
```

**(g) claim attaches an unowned inquiry**

```sql
-- Sign in on the website as the guest whose CONFIRMED email matches the
-- contact_email used in (a), open /account once, then check in the SQL Editor:
select user_id from public.inquiries where reference_code = '<CODE_FROM_A>';
-- expect: the guest's auth uid (the claim ran on the first /account load)
select public.claim_inquiries();
-- expect: 0 on later calls; user_id is never overwritten
```

**(h) cross-account isolation (RLS checked by hand)**

```sql
-- Simulate a second signed-in account (replace with its real uuid). The
-- second account must not see the first guest's row and must not claim it.
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<SECOND_USER_UUID>","email":"other@example.com"}';
select reference_code from public.inquiries;  -- expect: only the second account's rows
select public.claim_inquiries();              -- expect: 0
select user_id from public.inquiries where reference_code = '<CODE_FROM_A>'; -- expect unchanged
rollback;
```
