# Backend (reserved)

Reserved. There is no code here: Supabase covers authentication, access rules, functions, live updates and storage.

- The Node/Express/Drizzle backend is on standby and is not needed while Supabase covers the whole workflow (auth, RLS, RPC, Realtime, storage).
- It would be needed for: a payment gateway or channel-manager integration, heavy scheduled jobs, or complex availability logic.
- If it is ever opened, it must connect to the same Supabase Postgres instance.
- Supabase migrations in `supabase/migrations/` remain the single schema source; this directory never contains its own schema.
