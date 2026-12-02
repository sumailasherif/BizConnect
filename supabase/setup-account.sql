-- Bazar: make the Account page work (save details + profile photo).
-- Run in Supabase → SQL Editor. Safe to run more than once.
--
-- It only ADDS things: missing columns on public.profiles, "own row" rules,
-- and the public photo bucket "shop-media". It never drops a table or a
-- column, never deletes rows, and does not switch row security on or off
-- (another app may share this database).
--
-- A brand-new, empty Supabase project does not need this file: run the files
-- in supabase/migrations/ in order instead.

begin;

-- 1. Profile table and the columns the app reads and writes
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade
);
-- A table made just now has no rows or rules yet, so lock it down.
do $$
begin
  if not exists (select 1 from information_schema.columns
                 where table_schema = 'public' and table_name = 'profiles' and column_name <> 'id') then
    alter table public.profiles enable row level security;
  end if;
end $$;

alter table public.profiles add column if not exists role text default 'buyer';
alter table public.profiles add column if not exists full_name text;
alter table public.profiles add column if not exists phone text;
alter table public.profiles add column if not exists preferred_language text default 'en';
alter table public.profiles add column if not exists avatar_url text;

-- Resell verification (see supabase/migrations/20261202000100_resell_verification.sql).
-- Only the server writes these: they are deliberately NOT in the update grant below.
alter table public.profiles add column if not exists resell_verified_at timestamptz;
alter table public.profiles add column if not exists resell_nic_hash text;
create unique index if not exists profiles_resell_nic_hash_key
  on public.profiles (resell_nic_hash) where resell_nic_hash is not null;

grant select on public.profiles to authenticated;
grant update (full_name, phone, preferred_language, avatar_url) on public.profiles to authenticated;

-- 2. A signed-in person can read and edit their own row
drop policy if exists "bazar: read own profile" on public.profiles;
create policy "bazar: read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists "bazar: update own profile" on public.profiles;
create policy "bazar: update own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- 3. Give existing accounts a profile row
do $$
begin
  insert into public.profiles (id)
  select u.id from auth.users u
  where not exists (select 1 from public.profiles p where p.id = u.id);
exception when others then
  raise notice 'Could not create missing profile rows: %', sqlerrm;
end $$;

-- 4. Photo bucket: public to view, each person writes only in their own folder
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('shop-media', 'shop-media', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "bazar: read own media" on storage.objects;
create policy "bazar: read own media" on storage.objects
  for select to authenticated
  using (bucket_id = 'shop-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "bazar: upload own media" on storage.objects;
create policy "bazar: upload own media" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'shop-media' and (storage.foldername(name))[1] = (select auth.uid())::text);

commit;

-- Make the API notice the new columns straight away
notify pgrst, 'reload schema';

-- Check: what is in this project, and is row security on?
select c.relname as table_name, c.relrowsecurity as row_security_on
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;
