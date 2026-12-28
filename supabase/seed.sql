-- =============================================================================
-- Seed data: the three rate plans and the hotel's five rooms.
-- Run AFTER every migration in supabase/migrations/.
--
-- Matches apps/web/src/data/rates.ts and room-categories.ts, and the names in
-- apps/web/src/i18n/{en,ar}/rooms.json. Room count and prices are
-- owner-confirmed; room names are proposed.
--
-- Existing rows are left alone, so prices and availability that staff changed
-- in the dashboard are never overwritten. No bookings, users or staff here.
-- =============================================================================

insert into public.rate_plans (id, guests, price_egp, price_usd, status) values
  ('single', 1, 1500.00, 25.00, 'owner'),
  ('double', 2, 1800.00, 35.00, 'owner'),
  ('triple', 3, 2100.00, 50.00, 'owner')
on conflict (id) do nothing;

insert into public.rooms
  (id, name_en, name_ar, category, rate_plan_id, sort_order, status, is_bookable)
values
  ('single-1', 'Single Room 1', 'مفرد 1', 'single', 'single', 10, 'verified', true),
  ('single-2', 'Single Room 2', 'مفرد 2', 'single', 'single', 20, 'verified', true),
  ('double-1', 'Double Room 1', 'دبل 1', 'double', 'double', 30, 'verified', true),
  ('double-2', 'Double Room 2', 'دبل 2', 'double', 'double', 40, 'verified', true),
  ('triple-1', 'Triple Room', 'تربل', 'triple', 'triple', 50, 'verified', true)
on conflict (id) do nothing;
