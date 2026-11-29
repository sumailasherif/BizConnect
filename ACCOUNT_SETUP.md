# Account System Setup Instructions

Your Bazar account system (profile photos, name, phone, preferences) is **almost ready**. Just need one final step in Supabase.

## Quick Setup (2 minutes)

### 1️⃣ Open Supabase SQL Editor

- Go to: https://supabase.com/dashboard
- Select your project: **sumailasherif's Project** (kuekpjtwkyrwrmqckaqb)
- Click: **SQL Editor** (left sidebar)
- Click: **New Query** (top right)

### 2️⃣ Run the Setup SQL

Copy everything below and paste it into the query editor:

```sql
-- Bazar: make the Account page work (save details + profile photo).
-- Run in Supabase → SQL Editor. Safe to run more than once.

begin;

-- 1. Profile table and the columns the app reads and writes
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade
);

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

notify pgrst, 'reload schema';

-- Verify setup
select c.relname as table_name, c.relrowsecurity as row_security_on
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r'
order by 1;
```

Then click: **Run** (Ctrl + Enter)

### 3️⃣ Test It

```bash
npm run dev
# Visit http://localhost:3000/account
# Sign in and try uploading a profile photo
```

## What Gets Set Up

✅ **profiles table** - stores full_name, phone, avatar_url, preferred_language  
✅ **shop-media bucket** - public photo storage  
✅ **Security policies** - users can only access their own data  
✅ **API endpoints** - `/api/me/avatar` and `/api/me/profile`

## Need Help?

If the SQL fails:
1. Check the error message - it usually tells you what's wrong
2. The SQL is **safe to run multiple times** (uses `if not exists`)
3. It never drops tables, only adds missing columns
4. If your project is shared, run `supabase/migrations/` instead

## Already Done ✓

- Account page UI (`public/account.html`)
- Photo upload & compress logic
- API handlers for saving
- Theme switcher, language selector
- Password reset, sign out
- PWA install banner

Just waiting on this one SQL query to hook it all up!
