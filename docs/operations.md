# Operations

What to check when something breaks, and routine tasks for the owner.

## "Supabase Preview" fails with a database timeout

```text
failed to connect to postgres: ... dial error: timeout: context deadline exceeded
```

The check could not reach the database at all, so no SQL file was read or run. It is not a fault in the code.

1. Open the `italia-hotel` project in the Supabase dashboard. Supabase pauses Free Plan projects after about a week of low activity. If it is paused, choose **Resume project** and wait until it is ready. Data and settings return as they were; the documentation gives one year to do this.
2. If it is already running, look at its health and at Settings > Database > Network restrictions, then at status.supabase.com.
3. On GitHub, open the failed check and choose **Re-run**.

While the project is paused, sign-in, accounts, notifications and the dashboard do not work, and booking requests are not saved. The rest of the website keeps working because its content is in files.

To stop it from recurring, the project needs regular database activity or a paid plan.

## Does merging apply migrations?

It must not: migrations are applied by hand, and **Deploy to production** in the GitHub integration should be off (Project Settings > Integrations). The integration does run a check on `main` and connect to the database, so confirm that setting before merging a pull request that adds a migration.

## Roll back the website

In Vercel, open the project, then Deployments, and promote the last good deployment. Then revert the pull request on GitHub, or the next merge brings the fault back. The website and the dashboard are separate Vercel projects.

A database change is not undone by this. Add a new migration that reverses it; never edit an applied one.

## Change the hotel Wi-Fi

1. Change the password on the router.
2. In the dashboard, open **Wi-Fi** as an admin and enter the new network. Guests with a confirmed current stay see it on their account page.
3. Replace any printed QR code.

Never put the password in this repository, an issue or a chat.

## Deployment limit on Vercel

Vercel skips the app a commit did not touch. If both still build on every push, see [Deployment](deployment.md#one-commit-one-deployment).
