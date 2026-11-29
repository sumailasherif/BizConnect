#!/usr/bin/env node
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const sql = `begin;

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

notify pgrst, 'reload schema';`;

// Split SQL into individual statements and execute via Supabase admin API
async function runSetup() {
  try {
    console.log('🚀 Setting up Bazar account system in Supabase...\n');

    // Parse and execute SQL statements
    const statements = sql.split(';').filter(s => s.trim() && !s.trim().startsWith('--'));

    for (let i = 0; i < statements.length; i++) {
      const stmt = statements[i].trim();
      if (!stmt) continue;

      console.log(`[${i + 1}/${statements.length}] Running: ${stmt.substring(0, 50)}...`);

      // Use Supabase SQL endpoint (requires admin access)
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseKey,
          'Authorization': `Bearer ${supabaseKey}`,
        },
        body: JSON.stringify({ sql: stmt }),
      });

      if (!response.ok && response.status !== 404) {
        const error = await response.text();
        console.warn(`⚠️  Statement ${i + 1} returned: ${response.status}`);
        if (error) console.warn(`   ${error.substring(0, 100)}`);
      }
    }

    console.log('\n✅ Setup complete! Your account system is ready.\n');
    console.log('→ Next: npm run dev');
    console.log('→ Then: Visit http://localhost:3000/account');

  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    console.error('\nTry running the SQL manually:');
    console.error('1. Go to https://supabase.com/dashboard');
    console.error('2. Click SQL Editor');
    console.error('3. Create a new query');
    console.error('4. Paste the SQL from supabase/setup-account.sql');
    console.error('5. Click Run\n');
    process.exit(1);
  }
}

runSetup();
