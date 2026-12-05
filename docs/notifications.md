# Notifications

In-app notifications for signed-in guests: a bell in the site header and the notifications tab on `/account`. Email is deliberately not wired yet.

Migration: `supabase/migrations/20261207000100_notifications.sql` ("Migration 12"), applied by the owner by hand (see [Supabase setup](supabase-setup.md)).

## The table and its grants

`public.notifications` stores one row per event:

| Column | Meaning |
| --- | --- |
| `id` | Primary key. |
| `user_id` | The guest (`auth.users`), cascade on delete. |
| `kind` | `booking_created`, `booking_linked` or `booking_status`. |
| `data` | `jsonb` with `reference_code`, `status`, and whatever the app needs. |
| `read_at` | Per-guest read state; null means unread. |
| `created_at` | Timestamp, indexed with `user_id` for the list. |

A row stores **no display text**: the app renders copy from i18n (`account:notifications.kinds.*`) so English and Arabic both work.

Grants are the narrowest in the project: RLS is enabled with only select-own and update-own policies, `authenticated` gets `select` and a **column-level** `update (read_at)`, and `anon` gets nothing. There is no insert or delete policy, and row level security is not forced, so the definer functions (running as the owner) can write rows while a browser cannot.

## The three triggers

All three observe `public.inquiries` and only write a notification:

1. `after insert` with `new.user_id is not null` → `booking_created`.
2. `after update` when `old.user_id is null and new.user_id is not null` → `booking_linked` (this is how the Stage 2 claim becomes a notification without changing `claim_inquiries`).
3. `after update of status` when `new.user_id is not null and old.status is distinct from new.status` → `booking_status` with the new status (staff changes in the dashboard notify the guest with no dashboard change).

Each trigger function is `SECURITY DEFINER` with `search_path = ''`, never updates `inquiries`, and swallows its own errors, so a notification can never fail a booking. `submit_inquiry` and `claim_inquiries` are unchanged.

## The helper and why only triggers call it

`public.create_notification(p_user_id, p_kind, p_data)` returns the new id (or null for a null user), raises on an unknown kind, and is revoked from `public`, `anon` and `authenticated`. Only the triggers and server-side code can call it.

## Realtime delivery

The table is added to the `supabase_realtime` publication with the same guarded `do` block migration 4 used for inquiries. The web provider (`apps/web/src/features/notifications/`) subscribes to `notifications:<user id>` with a `postgres_changes` filter on the guest's `user_id`, prepends incoming rows, dedupes by id and caps at 50. It refetches on every `SUBSCRIBED` (including reconnects), so a dropped socket cannot leave a gap.

Realtime is best-effort: if the socket never connects, the bell and the tab still work from the server functions (`apps/web/src/lib/notifications-data.ts`). Both the bell and the tab read under the visitor's own session; RLS decides what is visible. Realtime and RLS are checked by hand in SQL, not faked in vitest.

## The email seam

No email provider is wired yet and no provider key is stored. When one is added, `create_notification` is the single place a send is queued, and only for critical kinds:

- `booking_created` would email.
- `booking_status` would email only when the new status is `confirmed` or `cancelled`.
- `booking_linked` would not email.

## Manual checks (Supabase SQL Editor)

```sql
-- as a signed-in guest via the API, or as the owner with a real user:
select public.create_notification('<USER_UUID>', 'booking_created',
  jsonb_build_object('reference_code', 'IHC-TEST'));
-- then in the app as that guest: the badge increments without a reload.
-- a second guest must not see or mark it read (RLS by hand).
```
