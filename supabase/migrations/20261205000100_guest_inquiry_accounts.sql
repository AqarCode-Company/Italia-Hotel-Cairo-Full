-- =============================================================================
-- Migration 10: link booking inquiries to guest accounts (Italia Hotel Cairo)
--
-- Why: Stage 1 added guest sign-in to the public website, and guests need to
-- see the inquiries they submitted. user_id records the guest who owns a
-- booking (created_by already records the staff member who entered a row).
-- Ownership is decided server-side in submit_inquiry only; guests never get
-- an insert, update or delete policy on inquiries, so a guest can read their
-- own rows but can never edit a booking. A guest who signs in later with the
-- same confirmed email has their unowned inquiries claimed.
--
-- Also tightens the public path: the website form now requires BOTH a phone
-- number and an email address. The table constraint stays permissive because
-- the dashboard's staff form may record a walk-in or phone booking with only
-- one contact channel; only public.submit_inquiry is strict.
--
-- Idempotent: safe to re-run. Do not edit earlier migrations.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Ownership column and index
-- -----------------------------------------------------------------------------
alter table public.inquiries
  add column if not exists user_id uuid references auth.users (id) on delete set null;

create index if not exists inquiries_user_id_idx
  on public.inquiries (user_id)
  where user_id is not null;

-- -----------------------------------------------------------------------------
-- 2. Guests may read their own inquiries. Staff policies are untouched.
-- No guest insert/update/delete policy: writes stay inside submit_inquiry.
-- -----------------------------------------------------------------------------
drop policy if exists inquiries_select_own on public.inquiries;
create policy inquiries_select_own
  on public.inquiries for select
  to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- 3-4. submit_inquiry: set ownership server-side and require both contacts.
-- Same signature and grants as before. Any user_id in the payload is ignored.
-- -----------------------------------------------------------------------------
create or replace function public.submit_inquiry(payload jsonb)
returns text
language plpgsql
security definer
set search_path = ''
volatile
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_name text;
  v_phone text;
  v_email text;
  v_language text;
  v_nationality text;
  v_guests smallint;
  v_guests_raw text;
  v_check_in_raw text;
  v_check_out_raw text;
  v_check_in date;
  v_check_out date;
  v_today date;
  v_room_id text;
  v_room_label text;
  v_payload_label text;
  v_notes text;
  v_arrival text;
  v_consent_version text;
  v_ip text;
  v_bucket text;
  v_window_start timestamptz;
  v_hits_bucket int;
  v_hits_global int;
  v_code text;
  v_attempt int;
begin
  -- 1) Honeypot: the public form has a hidden "website" field that humans
  -- never fill. Bots get a plausible code in the same format and nothing
  -- is stored, so they learn nothing from the response.
  if coalesce(payload->>'website', '') <> '' then
    return public.generate_reference_code();
  end if;

  -- 2) Rate limiting: at most 5 inserts per hour per client bucket and
  -- 200 per hour globally. Buckets use the hour-truncated window.
  -- A rejected call raises, which rolls back its own increment, so once
  -- the persisted count reaches the limit every further call in the same
  -- window is rejected as well.
  v_ip := nullif(
    btrim(split_part(
      coalesce(current_setting('request.headers', true)::json->>'x-forwarded-for', ''),
      ',', 1)),
    '');
  v_bucket := case
    when v_ip is null then 'unknown'
    else md5('ip:' || v_ip)
  end;
  v_window_start := date_trunc('hour', now());

  -- Opportunistic cleanup of counters older than 2 days.
  delete from public.inquiry_rate_limits
  where window_start < now() - interval '2 days';

  insert into public.inquiry_rate_limits as rl (bucket, window_start, hits)
    values (v_bucket, v_window_start, 1)
    on conflict (bucket, window_start)
    do update set hits = rl.hits + 1
    returning rl.hits into v_hits_bucket;

  insert into public.inquiry_rate_limits as rl (bucket, window_start, hits)
    values ('global', v_window_start, 1)
    on conflict (bucket, window_start)
    do update set hits = rl.hits + 1
    returning rl.hits into v_hits_global;

  if v_hits_bucket > 5 or v_hits_global > 200 then
    raise exception 'rate_limited' using errcode = 'P0001';
  end if;

  -- 3) Validation. Every violation raises errcode P0001 with the message
  -- 'invalid_payload:<field>'. Malformed dates/numbers are caught as
  -- invalid_payload, never as raw cast errors.
  v_name := btrim(coalesce(payload->>'guest_name', ''));
  if v_name is null or char_length(v_name) not between 2 and 120 then
    raise exception 'invalid_payload:guest_name' using errcode = 'P0001';
  end if;

  -- The public path requires both contact channels. Format checks stay.
  v_phone := nullif(btrim(coalesce(payload->>'contact_phone', '')), '');
  if v_phone is null then
    raise exception 'invalid_payload:contact_phone' using errcode = 'P0001';
  end if;
  if v_phone !~ '^[0-9+() -]{6,25}$' then
    raise exception 'invalid_payload:contact_phone' using errcode = 'P0001';
  end if;

  v_email := nullif(btrim(coalesce(payload->>'contact_email', '')), '');
  if v_email is null then
    raise exception 'invalid_payload:contact_email' using errcode = 'P0001';
  end if;
  if char_length(v_email) > 254
      or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'invalid_payload:contact_email' using errcode = 'P0001';
  end if;

  v_check_in_raw := coalesce(payload->>'check_in', '');
  v_check_out_raw := coalesce(payload->>'check_out', '');
  if v_check_in_raw = '' then
    raise exception 'invalid_payload:check_in' using errcode = 'P0001';
  end if;
  if v_check_out_raw = '' then
    raise exception 'invalid_payload:check_out' using errcode = 'P0001';
  end if;
  if v_check_in_raw !~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then
    raise exception 'invalid_payload:check_in' using errcode = 'P0001';
  end if;
  if v_check_out_raw !~ '^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$' then
    raise exception 'invalid_payload:check_out' using errcode = 'P0001';
  end if;
  begin
    v_check_in := v_check_in_raw::date;
  exception when others then
    raise exception 'invalid_payload:check_in' using errcode = 'P0001';
  end;
  begin
    v_check_out := v_check_out_raw::date;
  exception when others then
    raise exception 'invalid_payload:check_out' using errcode = 'P0001';
  end;

  v_today := (now() at time zone 'Africa/Cairo')::date;
  if v_check_in < v_today then
    raise exception 'invalid_payload:check_in' using errcode = 'P0001';
  end if;
  if v_check_out <= v_check_in then
    raise exception 'invalid_payload:check_out' using errcode = 'P0001';
  end if;
  -- 365 nights is a technical sanity bound only, not a hotel stay policy.
  if (v_check_out - v_check_in) > 365 then
    raise exception 'invalid_payload:check_out' using errcode = 'P0001';
  end if;

  v_guests_raw := coalesce(payload->>'guests', '');
  if v_guests_raw !~ '^[0-9]{1,2}$' then
    raise exception 'invalid_payload:guests' using errcode = 'P0001';
  end if;
  v_guests := v_guests_raw::smallint;
  if v_guests < 1 or v_guests > 20 then
    raise exception 'invalid_payload:guests' using errcode = 'P0001';
  end if;

  v_language := nullif(btrim(coalesce(payload->>'language', '')), '');
  if v_language is null or v_language not in ('ar', 'en') then
    raise exception 'invalid_payload:language' using errcode = 'P0001';
  end if;

  v_nationality := nullif(btrim(coalesce(payload->>'nationality_group', '')), '');
  if v_nationality is not null and v_nationality not in ('egyptian', 'foreign') then
    raise exception 'invalid_payload:nationality_group' using errcode = 'P0001';
  end if;

  v_room_id := nullif(btrim(coalesce(payload->>'room_id', '')), '');
  v_room_label := null;
  if v_room_id is not null then
    if not exists (
      select 1 from public.rooms r
      where r.id = v_room_id and r.is_bookable
    ) then
      raise exception 'invalid_payload:room_id' using errcode = 'P0001';
    end if;
    select r.name_en into v_room_label
    from public.rooms r
    where r.id = v_room_id;
  end if;

  v_notes := coalesce(payload->>'notes', '');
  if char_length(v_notes) > 1000 then
    raise exception 'invalid_payload:notes' using errcode = 'P0001';
  end if;

  v_arrival := nullif(btrim(coalesce(payload->>'arrival_time', '')), '');
  if v_arrival is not null and char_length(v_arrival) > 40 then
    raise exception 'invalid_payload:arrival_time' using errcode = 'P0001';
  end if;

  if coalesce(payload->>'consent', '') <> 'true' then
    raise exception 'invalid_payload:consent' using errcode = 'P0001';
  end if;

  v_consent_version := nullif(btrim(coalesce(payload->>'consent_version', '')), '');
  if char_length(coalesce(v_consent_version, '')) > 20 then
    raise exception 'invalid_payload:consent_version' using errcode = 'P0001';
  end if;

  v_payload_label := nullif(btrim(coalesce(payload->>'room_label', '')), '');
  if char_length(coalesce(v_payload_label, '')) > 120 then
    raise exception 'invalid_payload:room_label' using errcode = 'P0001';
  end if;
  v_room_label := coalesce(v_payload_label, v_room_label);

  -- 4) Insert. source is forced to 'web_form' (any source in the payload is
  -- ignored), status starts at 'new', consent is recorded now, and user_id is
  -- the signed-in guest (or null when signed out). A user_id in the payload is
  -- never read.
  -- 5) Retry on unique_violation of reference_code: each attempt re-evaluates
  -- the volatile default and gets a fresh code (up to 5 attempts).
  for v_attempt in 1..5 loop
    begin
      insert into public.inquiries (
        user_id, room_id, room_label, check_in, check_out, guests,
        guest_name, contact_phone, contact_email,
        language, nationality_group, arrival_time, notes,
        consent_at, consent_version, source, status
      ) values (
        v_user_id, v_room_id, v_room_label, v_check_in, v_check_out, v_guests,
        v_name, v_phone, v_email,
        v_language, v_nationality, v_arrival, v_notes,
        now(), v_consent_version, 'web_form', 'new'
      )
      returning reference_code into v_code;

      -- 6) Return the reference code only; never row data.
      return v_code;
    exception
      when unique_violation then
        if v_attempt = 5 then
          raise;
        end if;
    end;
  end loop;

  -- Unreachable: the loop returns or the 5th unique_violation re-raises.
  raise exception 'invalid_payload:reference_code' using errcode = 'P0001';
end;
$$;

revoke all on function public.submit_inquiry(jsonb) from public;
grant execute on function public.submit_inquiry(jsonb) to anon, authenticated;

-- -----------------------------------------------------------------------------
-- 5. Claim: attach unowned inquiries with the guest's confirmed email.
-- Never overwrites an existing user_id, never claims on an unconfirmed
-- address, and compares trimmed, case-insensitively.
-- -----------------------------------------------------------------------------
create or replace function public.claim_inquiries()
returns integer
language plpgsql
security definer
set search_path = ''
volatile
as $$
declare
  v_uid uuid := (select auth.uid());
  v_email text;
  v_claimed integer;
begin
  if v_uid is null then
    return 0;
  end if;

  select lower(btrim(coalesce(u.email, '')))
  into v_email
  from auth.users u
  where u.id = v_uid
    and u.email_confirmed_at is not null;

  if v_email is null or v_email = '' then
    return 0;
  end if;

  update public.inquiries
  set user_id = v_uid
  where user_id is null
    and contact_email is not null
    and lower(btrim(contact_email)) = v_email;

  get diagnostics v_claimed = row_count;
  return v_claimed;
end;
$$;

revoke all on function public.claim_inquiries() from public, anon;
grant execute on function public.claim_inquiries() to authenticated;

-- =============================================================================
-- Owner: apply this file by hand in the Supabase SQL Editor after the Stage 2
-- migration, as supabase/migrations/20261205000100_guest_inquiry_accounts.sql.
-- Then run the claim and cross-account checks in docs/booking-data-model.md.
-- =============================================================================
