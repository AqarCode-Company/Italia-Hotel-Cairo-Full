-- =============================================================================
-- Migration 8: Supabase Storage bucket & RLS policies for hotel-media
-- Organizes images into split folders: hero/, rooms/, common-areas/, food/,
-- city/, team/, brand/.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hotel-media',
  'hotel-media',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists hotel_media_public_select on storage.objects;
create policy hotel_media_public_select
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'hotel-media');

drop policy if exists hotel_media_admin_insert on storage.objects;
create policy hotel_media_admin_insert
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'hotel-media' and (select public.is_admin()));

drop policy if exists hotel_media_admin_update on storage.objects;
create policy hotel_media_admin_update
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'hotel-media' and (select public.is_admin()))
  with check (bucket_id = 'hotel-media' and (select public.is_admin()));

drop policy if exists hotel_media_admin_delete on storage.objects;
create policy hotel_media_admin_delete
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'hotel-media' and (select public.is_admin()));

-- Link related storage images to rooms
alter table public.rooms
  add column if not exists image_urls text[] not null default '{}';
