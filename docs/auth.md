# Guest authentication (public website)

The public site (`apps/web`) supports guest sign-in with **Supabase Auth**, using the same project and account model as the staff dashboard. Only magic links and (optionally) Google are enabled: there is no email/password form and no second Supabase project.

## Routes

| Route | Purpose |
| --- | --- |
| `/login` | Sign in with a magic link or Google; includes a create-account tab. |
| `/signup` | The same screen, opening on the create-account tab. |
| `/auth/callback` | Exchanges the PKCE code once, then loads the safe `next` path. |
| `/account` | Protected profile page: header (avatar, name, email, member since, booking count) and four tabs (bookings, notifications, personal data, security). The open tab is `?tab=`; an old `?tab=privacy` link opens security. Its data loads once and tabs switch in the browser without a server call. |
| `/account/bookings/$reference` | One booking, filtered by reference under the owner's session. A reference that is not the guest's shows the same not-found state as a missing one. |

Signed-out visitors to `/account` are redirected to `/login?next=%2Faccount`. Signed-in visitors to `/login` or `/signup` are sent to their `next` target (default `/account`). Auth pages are `noindex, nofollow`. The sign-in tab never creates a user (`shouldCreateUser: false`); only the create-account tab does.

## Account profile (Stage 3)

`/account` is a real profile page. Everything is the signed-in guest's own data, read and written under their own session, so RLS is the boundary.

The header also carries a notification bell for signed-in guests, and the notifications tab lists the same rows: see [Notifications](notifications.md).

- **`public.guest_profiles`** is the guest table, keyed by `auth.users.id`, with owner-only select/insert/update policies and no staff policy. `ensure_guest_profile()` creates the default row on first visit (no trigger on `auth.users`). Guests never appear in `public.profiles`: that table is staff only, and nothing in the website can insert, update or delete a staff row.
- **Avatar**: the private `avatars` bucket holds one folder per user (`avatars/<uid>/avatar.<ext>`), 2 MB, JPEG/PNG/WebP. Storage policies compare the first path segment with `auth.uid()`, so nobody can list or read another guest's folder. The page renders a short-lived signed URL created server-side.
- **Personal data** edits display name, phone and country through a server function that trims, length-checks and writes only the visitor's own row.
- **Security**: changing the email calls `supabase.auth.updateUser({ email })` under the visitor's session, which sends a confirmation link to the new address; the address changes only after that link is opened. Sign out of all devices uses `signOut({ scope: "global" })` through the browser client, then a full navigation. The account has no password (magic link or Google only).
- **Export**: `export_my_account()` takes no parameter, so it cannot be pointed at another user. It returns the guest's profile, bookings (from `inquiries.user_id`, newest first) and open deletion request; the page turns it into a readable, printable page in the guest's language, `italia-hotel-account-<yyyy-mm-dd>.html`, built in `lib/account-export.ts`.
- **Deletion request**: `request_account_deletion()` is idempotent and returns the open request's timestamp. A partial unique index allows one open request per guest. It is a request for the hotel to action; the account is not deleted by the client, and no email is sent from the client.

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

Keep sign-ups enabled for magic-link sign-up. Staff access is still gated by a `public.profiles` row; a guest auth account alone never grants dashboard access. Enable the Google provider before setting `VITE_AUTH_GOOGLE_ENABLED=true`. Email delivery (SMTP) is documented in [Email setup](email-setup.md).

### Google sign-in

The button and callback are built; these settings turn them on:

1. In Google Cloud, open **Google Auth Platform**, set the app name and support email, and publish the app.
2. Create an OAuth client of type **Web application**. Add the website address as an authorized JavaScript origin, and `https://<project-ref>.supabase.co/auth/v1/callback` as the authorized redirect URI.
3. In Supabase, **Authentication > Sign In / Providers > Google**, enable the provider and paste the client ID and secret. The secret belongs only there.
4. In Vercel, set `VITE_AUTH_GOOGLE_ENABLED=true` on the web project and redeploy.

Do step 4 last: the button would show an error while the provider is off.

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
- `src/test/account-profile.test.ts` covers the tab key reducer (including the RTL flip), the `?tab=` validator, the avatar file check, the export filename builder and the profile normalizer.
- `src/test/account-tabs.test.tsx` renders the tab strip: four tabs, exactly one selected, and an arrow key moves the selection into the panel.
- The full flow still needs a manual check against the real Supabase project: signed-out redirect, magic-link return, session refresh on reload/hard navigation, cross-tab sign-out, Google callback, booking claim, and both locales at 390px and 1280px.
