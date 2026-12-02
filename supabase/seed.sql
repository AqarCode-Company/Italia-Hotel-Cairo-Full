-- =============================================================================
-- Seed data for the inquiry backend.
-- Run AFTER all four migrations in supabase/migrations/.
--
-- Facts come only from the repository:
--   * rooms: ids, statuses, and names from apps/web/src/data/rooms.ts and
--     apps/web/src/i18n/{en,ar}/room.json (names are copy, not new facts).
--   * rate_plans: guests, EGP and USD amounts, and status from
--     apps/web/src/data/rates.ts (owner-provided, status 'owner').
--
-- is_bookable is true only where the room status is 'verified' in the repo.
-- rate_plan_id is NULL for every room on purpose: the mapping between rooms
-- and rate categories is an open owner decision (A10) and must not be guessed.
--
-- No inquiries, no auth users, and no profiles are seeded.
-- =============================================================================

insert into public.rate_plans (id, guests, price_egp, price_usd, status) values
  ('single', 1, 1500.00, 25.00, 'owner'),
  ('double', 2, 1800.00, 35.00, 'owner'),
  ('triple', 3, 2100.00, 50.00, 'owner')
on conflict (id) do nothing;

insert into public.rooms (id, name_en, name_ar, status, is_bookable, rate_plan_id, sort_order) values
  (
    'economy-single',
    'Economy Single Room',
    'غرفة إيكونومي مفردة',
    'unconfirmed',
    false,
    null,
    1
  ),
  (
    'superior-room',
    'Superior Room',
    'غرفة سوبيريور',
    'verified',
    true,
    null,
    2
  ),
  (
    'city-double-balcony',
    'City Double Room with Balcony',
    'غرفة دبل بإطلالة على المدينة مع بلكونة',
    'unconfirmed',
    false,
    null,
    3
  ),
  (
    'design-triple-city-view',
    'Design Triple Room, City View',
    'غرفة تريبل ديزاين بإطلالة على المدينة',
    'verified',
    true,
    null,
    4
  )
on conflict (id) do nothing;
