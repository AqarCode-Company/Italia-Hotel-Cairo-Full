# Email setup (Resend SMTP + Supabase Auth)

Supabase Auth sends the magic links, email-change confirmations and staff invitations for this project. Without custom SMTP it falls back to the built-in mailer, which is heavily rate limited and answers real traffic with `500: Error sending confirmation email`. This project sends through **Resend**.

## 1. Resend

1. In [Resend](https://resend.com) add the sending domain under **Domains** and create the DNS records it shows (SPF, DKIM and, when listed, DMARC). Wait until the domain is verified.
2. Create an API key with sending permission under **API Keys**. This key is the SMTP password.
3. The From address must be on the verified domain (for example `no-reply@yourdomain.com`). Resend's shared test sender only delivers to the account owner's own address, so it cannot serve hotel guests.
4. Optionally set `SMTP_FROM_NAME` to the display name guests see, such as `Italia Hotel Cairo`.

Resend SMTP settings:

| Setting | Value |
| --- | --- |
| Host | `smtp.resend.com` |
| Port | `465` (SSL) |
| Username | `resend` |
| Password | your Resend API key |
| From address | an address on the verified domain |
| From name | `Italia Hotel Cairo` |

## 2. Supabase dashboard

1. Go to **Authentication → Emails → SMTP Settings**, enable custom SMTP and enter the values above, including the sender email and sender name. Save.
2. Go to **Authentication → URL Configuration**:
   - **Site URL:** `https://italia-hotel.vercel.app`
   - **Redirect URLs:** add
     - `https://italia-hotel.vercel.app/auth/callback`
     - `http://localhost:3000/auth/callback`
     - `http://localhost:5173/auth/callback` (Vite's default dev port)
     - `https://italia-hotel-dashboard.vercel.app/accept-invite` (staff invitations)
     - any preview domain or other local port you use

The callback route only honours same-origin paths, but Supabase still refuses a redirect that is not on this allow list.

## 3. Apply the same settings from the repository

`scripts/configure-auth-smtp.mjs` PATCHes the Supabase Management API with the same settings, so the configuration can be reproduced without clicking through the dashboard. It uses Node's built-in `fetch` (Node 20+) and has no dependencies.

Copy `.env.example` to `.env` (git-ignored) and fill:

| Variable | Purpose |
| --- | --- |
| `SUPABASE_ACCESS_TOKEN` | Personal access token from the Supabase account settings. |
| `SUPABASE_PROJECT_REF` | Project ref from the Supabase project URL. |
| `SMTP_HOST` | `smtp.resend.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | `resend` |
| `SMTP_PASS` | Resend API key. |
| `SMTP_FROM_EMAIL` | From address on the verified domain. |
| `SMTP_FROM_NAME` | Sender display name. |
| `SITE_URL` | `https://italia-hotel.vercel.app` |
| `EXTRA_REDIRECT_URLS` | Comma-separated extra redirect URLs (the localhost callbacks). |

Preview the request first; the dry run masks the SMTP password:

```sh
node --env-file=.env scripts/configure-auth-smtp.mjs --dry-run
```

Then apply it:

```sh
node --env-file=.env scripts/configure-auth-smtp.mjs
```

Never commit `.env` or paste the access token, Resend key or SMTP password into the repository, an issue or a chat. `.env` is already git-ignored.

## 4. Sending limits

The built-in mailer is capped at **2 emails per hour**, which is not enough for magic links in normal use. With a custom SMTP provider the email rate limit becomes configurable in the Supabase dashboard under **Authentication → Rate Limits** (the email-sent limit), within what your Supabase plan allows. Resend has its own daily/monthly quota and rate limit on the API key, so check both dashboards if delivery stops.

Custom SMTP is what removes the `Error sending confirmation email` failure; the built-in mailer is not suitable for production.

## 5. Verify

1. Request a magic link from `/login` (and from `/signup`).
2. Check that the email arrives and that the link returns through `/auth/callback` to `/account`.
3. If it fails, read **Authentication → Logs** in Supabase and the Resend **Emails** log: an SMTP authentication error usually means the API key is wrong, and a rejected sender usually means the domain or From address is not verified.
4. Re-test both locales (English and Arabic) and both localhost and the production URL, since each redirect target must be allow-listed.
