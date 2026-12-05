# Guest authentication (public website)

The public site (`apps/web`) supports guest sign-in with **Supabase Auth**, using the same project and account model as the staff dashboard. Only magic links and (optionally) Google are enabled: there is no email/password form and no second Supabase project.

## Routes

| Route | Purpose |
| --- | --- |
| `/login` | Sign in with a magic link or Google; includes a create-account tab. |
| `/signup` | The same screen, opening on the create-account tab. |
| `/auth/callback` | Exchanges the PKCE code once, then loads the safe `next` path. |
| `/account` | Protected account page: signed-in email, sign-out, and the guest's bookings list. |

Signed-out visitors to `/account` are redirected to `/login?next=%2Faccount`. Signed-in visitors to `/login` or `/signup` are sent to their `next` target (default `/account`). Auth pages are `noindex, nofollow`. The sign-in tab never creates a user (`shouldCreateUser: false`); only the create-account tab does.

## Session model

- `src/lib/auth/browser-client.ts` creates one cached `createBrowserClient` with PKCE, persisted sessions, and automatic refresh. It returns `null` when Supabase is not configured.
- `src/lib/auth/server-client.ts` creates a **per-request** `createServerClient` from the TanStack Start cookie helpers and writes rotated cookies back to the response.
- `src/start.ts` appends a request middleware that refreshes the session only when an `sb-` auth cookie exists and Supabase is configured. Anonymous requests never call Supabase.
- The root route resolves the visitor in `beforeLoad` with `getSessionUser` (a `GET` server function using `getClaims()`), so the server render and first client paint agree. `AuthSessionProvider` seeds from that value and subscribes to `onAuthStateChange` for client-side changes and cross-tab sign-out.

## Environment

Add these to `apps/web/.env.local` (see `apps/web/.env.example`):

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Same project URL as the dashboard. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key only; never the secret key. |
| `VITE_AUTH_GOOGLE_ENABLED` | Only controls button rendering. Set to `true` only after the Google provider is enabled. |

The existing `src/lib/supabase.ts` inquiry client is intentionally unchanged: it keeps `persistSession: false` and is unrelated to auth.

## Supabase owner settings

Set the production Site URL and add the web callback URLs under **Authentication > URL Configuration**:

- `https://<production-web-domain>/auth/callback`
- `http://localhost:3000/auth/callback`
- `http://localhost:5173/auth/callback` when using Vite's default dev port

Keep sign-ups enabled for magic-link sign-up. Staff access is still gated by a `public.profiles` row; a guest auth account alone never grants dashboard access. Enable the Google provider before setting `VITE_AUTH_GOOGLE_ENABLED=true`.

## Account bookings

`/account` claims and lists the guest's inquiries on every load:

- `public.claim_inquiries()` attaches unowned inquiries whose `contact_email` matches the signed-in user's **confirmed** email (trimmed, case-insensitive). It never overwrites an existing owner.
- `src/lib/bookings.ts` lists only the signed-in guest's rows through `inquiries_select_own` RLS, using the visitor's own session. No service key is used in `apps/web`, and the query never accepts a user id from the client.
- The booking confirmation offers a magic link to that email so a guest can open the booking in an account, or a link to `/account` when already signed in.
- Sign-out clears the TanStack Query cache before leaving the page, so the next visitor in the same tab cannot see the previous guest's rows.

RLS is the boundary and is verified by hand in SQL (see the manual script in [booking-data-model.md](booking-data-model.md)); vitest does not fake RLS.

## Tests and verification

- `src/test/auth.test.ts` covers `safeNextPath`, the account guard redirect, `googleAuthEnabled()`, and route resolution for `/login`, `/signup`, `/account`, `/auth/callback`.
- `src/test/bookings.test.ts` covers the allowed booking columns, the per-user query key, and the claim eligibility/comparison helpers.
- The full flow still needs a manual check against the real Supabase project: signed-out redirect, magic-link return, session refresh on reload/hard navigation, cross-tab sign-out, Google callback, booking claim, and both locales at 390px and 1280px.
