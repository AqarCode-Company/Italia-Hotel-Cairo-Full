# Security

Do not describe a vulnerability in a public issue, pull request or discussion.

## Report a vulnerability

Private reporting is enabled for this repository. Open the **Security** tab, choose **Report a vulnerability**, and include the affected page or file, the steps to reproduce, and the impact. Do not include real guest data.

## If a secret leaks

This repository is public and its history is permanent, so deleting the file is not enough. Change the secret first, then remove it:

- **Supabase secret key:** rotate it in Supabase under Settings > API Keys, then update the Vercel environment variables.
- **Resend or SMTP key:** revoke it in Resend and create another one.
- **Hotel Wi-Fi password:** change it on the router, then in the dashboard.

## Rules that protect guests

- Every table has row-level security. A signed-in guest is not staff; see [Booking data model](docs/booking-data-model.md).
- Secret keys never go in a `VITE_*` or `NEXT_PUBLIC_*` variable.
- Check photos for QR codes, passwords and documents before adding them; see [Images](docs/images.md).
