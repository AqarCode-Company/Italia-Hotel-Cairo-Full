-- Access rules every migration must preserve. Each block raises on violation.
-- Add a block here when a migration introduces a table, RPC or policy.
insert into auth.users (id, email, email_confirmed_at) values
  ('00000000-0000-0000-0000-00000000000a', 'guest-a@example.com', now()),
  ('00000000-0000-0000-0000-00000000000b', 'guest-b@example.com', now()),
  ('00000000-0000-0000-0000-00000000000c', 'reception@example.com', now()),
  ('00000000-0000-0000-0000-00000000000d', 'admin@example.com', now());
insert into public.profiles (id, full_name, role) values
  ('00000000-0000-0000-0000-00000000000c', 'Reception', 'reception'),
  ('00000000-0000-0000-0000-00000000000d', 'Admin', 'admin');

-- Every public table has RLS on.
do $$
declare v text;
begin
  select string_agg(relname, ', ') into v from pg_class
  where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity;
  if v is not null then raise exception 'RLS is off on: %', v; end if;
end $$;

-- Every SECURITY DEFINER function pins search_path.
do $$
declare v text;
begin
  select string_agg(proname, ', ') into v from pg_proc
  where pronamespace = 'public'::regnamespace and prosecdef
    and not exists (select 1 from unnest(proconfig) c where c like 'search_path=%');
  if v is not null then raise exception 'search_path not pinned on: %', v; end if;
end $$;

-- An anonymous visitor can submit a booking but cannot read any table.
set role anon;
select public.submit_inquiry(jsonb_build_object(
  'guest_name', 'Guest A', 'contact_phone', '+20 100 000 0000',
  'contact_email', 'guest-a@example.com',
  'check_in', (current_date + 10)::text, 'check_out', (current_date + 12)::text,
  'guests', '2', 'language', 'ar', 'consent', 'true')) \g /dev/null
do $$
declare t text; n int;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    begin
      execute format('select count(*) from public.%I', t) into n;
      if n > 0 then raise exception 'anon can read % rows of %', n, t; end if;
    exception when insufficient_privilege then null;
    end;
  end loop;
end $$;
reset role;

-- Guest A claims their booking, sees only it, and cannot change it.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
do $$
declare n int;
begin
  if public.claim_inquiries() <> 1 then raise exception 'guest A could not claim their booking'; end if;
  select count(*) into n from public.inquiries;
  if n <> 1 then raise exception 'guest A sees % bookings, expected 1', n; end if;
  update public.inquiries set status = 'confirmed';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'guest A changed a booking'; end if;
  select count(*) into n from public.audit_log;
  if n <> 0 then raise exception 'guest A can read the audit log'; end if;
  begin
    insert into public.profiles (id, role) values (auth.uid(), 'admin');
    raise exception 'guest A made themselves staff';
  exception when insufficient_privilege then null;
  end;
end $$;

-- Guest B sees nothing of guest A's.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
declare n int;
begin
  if public.claim_inquiries() <> 0 then raise exception 'guest B claimed guest A''s booking'; end if;
  select (select count(*) from public.inquiries) + (select count(*) from public.notifications) into n;
  if n <> 0 then raise exception 'guest B sees guest A''s data'; end if;
end $$;

-- Reception works on bookings but cannot change prices or roles.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
do $$
declare n int;
begin
  update public.inquiries set status = 'contacted';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'reception cannot update a booking'; end if;
  update public.rate_plans set price_egp = 1;
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'reception changed prices'; end if;
  update public.profiles set role = 'admin';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'reception promoted themselves'; end if;
end $$;

-- Admin can change prices.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
do $$
declare n int;
begin
  update public.rate_plans set price_egp = price_egp;
  get diagnostics n = row_count;
  if n = 0 then raise exception 'admin cannot update prices'; end if;
end $$;
reset role;

-- Wi-Fi: only an admin reads or writes the table, and the audit log never
-- holds the password.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
set role authenticated;
do $$
declare n int;
begin
  insert into public.hotel_wifi (id, ssid, password) values (true, 'Test net', 'first-pass-1')
    on conflict (id) do update set ssid = excluded.ssid, password = excluded.password;
  insert into public.hotel_wifi (id, ssid, password) values (true, 'Test net', 'second-pass-2')
    on conflict (id) do update set ssid = excluded.ssid, password = excluded.password;
  select count(*) into n from public.hotel_wifi where password = 'second-pass-2';
  if n <> 1 then raise exception 'admin cannot save the Wi-Fi details'; end if;
  select count(*) into n from public.audit_log where table_name = 'hotel_wifi';
  if n <> 2 then raise exception 'Wi-Fi changes logged % times, expected 2', n; end if;
  select count(*) into n from public.audit_log a where a::text ~ '(first-pass-1|second-pass-2)';
  if n <> 0 then raise exception 'the audit log holds a Wi-Fi password'; end if;
end $$;

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
do $$
declare n int;
begin
  select count(*) into n from public.hotel_wifi;
  if n <> 0 then raise exception 'reception can read the Wi-Fi table'; end if;
  update public.hotel_wifi set ssid = 'x';
  get diagnostics n = row_count;
  if n <> 0 then raise exception 'reception changed the Wi-Fi details'; end if;
end $$;
reset role;

-- Wi-Fi for guests: only the booking's owner, only when confirmed, only from
-- the check-in day to the check-out day in Cairo.
create function pg_temp.wifi_rows(p_user uuid, p_status text, p_in int, p_out int) returns int
language plpgsql as $$
declare
  n int;
  today date := (now() at time zone 'Africa/Cairo')::date;
begin
  update public.inquiries set status = p_status, check_in = today + p_in, check_out = today + p_out
    where user_id = '00000000-0000-0000-0000-00000000000a';
  perform set_config('request.jwt.claim.sub', p_user::text, false);
  set local role authenticated;
  if (select count(*) from public.hotel_wifi) <> 0 then
    raise exception 'a guest can read the Wi-Fi table';
  end if;
  select count(*) into n from public.get_my_stay_wifi();
  reset role;
  return n;
end $$;
do $$
declare
  a uuid := '00000000-0000-0000-0000-00000000000a';
  b uuid := '00000000-0000-0000-0000-00000000000b';
begin
  if pg_temp.wifi_rows(a, 'confirmed', 0, 2) <> 1 then raise exception 'no Wi-Fi on the check-in day'; end if;
  if pg_temp.wifi_rows(a, 'confirmed', -2, 0) <> 1 then raise exception 'no Wi-Fi on the check-out day'; end if;
  if pg_temp.wifi_rows(a, 'confirmed', 1, 3) <> 0 then raise exception 'Wi-Fi shown before check-in'; end if;
  if pg_temp.wifi_rows(a, 'confirmed', -3, -1) <> 0 then raise exception 'Wi-Fi shown after check-out'; end if;
  if pg_temp.wifi_rows(a, 'contacted', 0, 2) <> 0 then raise exception 'Wi-Fi shown for an unconfirmed booking'; end if;
  if pg_temp.wifi_rows(a, 'cancelled', 0, 2) <> 0 then raise exception 'Wi-Fi shown for a cancelled booking'; end if;
  if pg_temp.wifi_rows(b, 'confirmed', 0, 2) <> 0 then raise exception 'guest B got Wi-Fi from guest A''s booking'; end if;
end $$;
set role anon;
do $$
begin
  perform * from public.get_my_stay_wifi();
  raise exception 'anon can call get_my_stay_wifi';
exception when insufficient_privilege then null;
end $$;
reset role;

-- Rooms: one row per physical room, each with a type and a rate.
do $$
declare n int;
begin
  select count(*) into n from public.rooms;
  if n <> 5 then raise exception '% rooms, expected 5', n; end if;
  select count(*) into n from public.rooms where category is null or rate_plan_id is distinct from category;
  if n <> 0 then raise exception '% rooms without a matching type and rate', n; end if;
end $$;

-- `authenticated` holds no delete or truncate anywhere, and guests can change
-- only the columns meant for them.
do $$
declare v text;
begin
  select string_agg(relname, ', ') into v from pg_class
  where relnamespace = 'public'::regnamespace and relkind = 'r'
    and (has_table_privilege('authenticated', oid, 'delete') or has_table_privilege('authenticated', oid, 'truncate'));
  if v is not null then raise exception 'authenticated can delete from: %', v; end if;
  if has_column_privilege('authenticated', 'public.notifications', 'data', 'update')
     or has_column_privilege('authenticated', 'public.guest_profiles', 'user_id', 'update')
     or has_table_privilege('authenticated', 'public.account_deletion_requests', 'insert') then
    raise exception 'guests can write more than intended';
  end if;
  if has_function_privilege('anon', 'public.export_my_account()', 'execute') then
    raise exception 'anon can call export_my_account';
  end if;
end $$;

-- A guest can still save a profile, ask for deletion once, and read only that.
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
set role authenticated;
do $$
declare n int;
begin
  perform public.ensure_guest_profile();
  update public.guest_profiles set display_name = 'A', phone = '1', country = 'EG';
  get diagnostics n = row_count;
  if n <> 1 then raise exception 'guest A cannot save their profile'; end if;
  update public.notifications set read_at = now();
  if public.request_account_deletion() <> public.request_account_deletion() then
    raise exception 'a second deletion request was opened';
  end if;
  select count(*) into n from public.account_deletion_requests;
  if n <> 1 then raise exception 'guest A sees % deletion requests, expected 1', n; end if;
end $$;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
do $$
begin
  if exists (select 1 from public.account_deletion_requests) then
    raise exception 'guest B sees guest A''s deletion request';
  end if;
end $$;
reset role;
