# Supabase backend

This directory is reserved for the future Supabase backend service, including database, authentication, and access policies. Do not add database migrations or environment files here until backend requirements and access policies are defined.

- The Node/Express/Drizzle backend is on standby and is not needed while Supabase covers the whole workflow (auth, RLS, RPC, Realtime, storage).
- It would be needed for: a payment gateway or channel-manager integration, heavy scheduled jobs, or complex availability logic.
- If it is ever opened, it must connect to the same Supabase Postgres instance.
- Supabase migrations in `supabase/migrations/` remain the single schema source; this directory never contains its own schema.
