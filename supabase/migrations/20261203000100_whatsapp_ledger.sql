-- Voice-to-Ledger · WhatsApp bookkeeper
--
-- A merchant links their WhatsApp number to their shop ("LINK 123456"), sends a sale as a
-- voice note or text, gets back a draft to confirm, and only then is it written to the ledger.
-- The same ledger_entries table feeds the dashboard, so WhatsApp and the app stay in sync.
-- All writes go through server routes with the service role; owners can only READ their rows.

-- 0. If a table with one of these names already exists from something else (a different layout,
--    e.g. no shop_id column), keep it safely as <name>_old instead of failing with
--    "column shop_id does not exist". Nothing is deleted. Safe to run this file more than once.
do $$
declare
  t record;
  ix record;
  suffix text := '_old_' || to_char(now(), 'YYYYMMDDHH24MISS');
begin
  for t in select * from (values
    ('shop_whatsapp_numbers', array['shop_id', 'phone_e164']),
    ('whatsapp_link_codes',   array['shop_id', 'code', 'expires_at']),
    ('ledger_entries',        array['shop_id', 'ref', 'amount_mur']),
    ('sale_drafts',           array['shop_id', 'draft', 'from_phone']),
    ('whatsapp_events',       array['message_id'])
  ) as v(tbl, cols)
  loop
    if to_regclass('public.' || t.tbl) is not null
       and (select count(*) from information_schema.columns
            where table_schema = 'public' and table_name = t.tbl and column_name = any (t.cols)) < cardinality(t.cols)
    then
      -- its indexes (incl. the primary key) are renamed too, so the new table can use the names
      for ix in select indexname from pg_indexes where schemaname = 'public' and tablename = t.tbl loop
        execute format('alter index public.%I rename to %I', ix.indexname, left(ix.indexname, 40) || suffix);
      end loop;
      execute format('alter table public.%I rename to %I', t.tbl, t.tbl || suffix);
      raise notice 'Kept the existing table % as % (different layout)', t.tbl, t.tbl || suffix;
    end if;
  end loop;
end $$;

-- 1. Which WhatsApp numbers may record sales for which shop (verified with a one-time code).
create table if not exists public.shop_whatsapp_numbers (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  phone_e164 text not null unique check (phone_e164 ~ '^[0-9]{7,15}$'),
  label text check (label is null or char_length(label) <= 60),
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists shop_whatsapp_numbers_shop_idx on public.shop_whatsapp_numbers (shop_id);

-- 2. One-time link codes created on the dashboard (valid 15 minutes, used once).
create table if not exists public.whatsapp_link_codes (
  code text primary key check (code ~ '^[0-9]{6}$'),
  shop_id uuid not null references public.shops (id) on delete cascade,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists whatsapp_link_codes_shop_idx on public.whatsapp_link_codes (shop_id);

-- 3. Confirmed money in / out. Same shape as the dashboard's ledger rows.
create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  occurred_at timestamptz not null default now(),
  ref text not null,
  type text not null default 'sale' check (type in ('sale', 'expense', 'refund')),
  party text check (party is null or char_length(party) <= 120),
  category text check (category is null or char_length(category) <= 60),
  item text not null check (char_length(item) <= 300),
  qty numeric(12, 2) not null default 1,
  amount_mur numeric(12, 2) not null check (amount_mur >= 0),
  vat_mur numeric(12, 2) not null default 0,
  method text not null default 'cash'
    check (method in ('cash', 'mcb_juice', 'card', 'blink', 'bank_transfer', 'unpaid')),
  status text not null default 'paid' check (status in ('paid', 'unpaid', 'void')),
  lines jsonb not null default '[]'::jsonb,
  source text not null default 'app' check (source in ('app', 'whatsapp', 'voice', 'import')),
  draft_id uuid,
  created_by_phone text,
  voided_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists ledger_entries_shop_idx on public.ledger_entries (shop_id, occurred_at desc);

-- 4. Drafts waiting for the merchant's "Yes".
create table if not exists public.sale_drafts (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  source text not null default 'whatsapp' check (source in ('whatsapp', 'app')),
  from_phone text,
  transcript text not null check (char_length(transcript) <= 2000),
  draft jsonb not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled', 'expired')),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  ledger_entry_id uuid references public.ledger_entries (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists sale_drafts_pending_idx on public.sale_drafts (shop_id, from_phone, created_at desc) where status = 'pending';

-- 5. Meta can deliver the same message twice: remember message ids we have handled.
create table if not exists public.whatsapp_events (
  message_id text primary key,
  received_at timestamptz not null default now()
);

alter table public.shop_whatsapp_numbers enable row level security;
alter table public.whatsapp_link_codes enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.sale_drafts enable row level security;
alter table public.whatsapp_events enable row level security;

drop policy if exists "wa numbers: owner reads" on public.shop_whatsapp_numbers;
create policy "wa numbers: owner reads" on public.shop_whatsapp_numbers for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid())));

drop policy if exists "ledger: owner reads" on public.ledger_entries;
create policy "ledger: owner reads" on public.ledger_entries for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid())));

drop policy if exists "drafts: owner reads" on public.sale_drafts;
create policy "drafts: owner reads" on public.sale_drafts for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid())));
-- whatsapp_link_codes and whatsapp_events: no policies = only the server (service role) can touch them.

grant all on public.shop_whatsapp_numbers, public.whatsapp_link_codes, public.ledger_entries,
  public.sale_drafts, public.whatsapp_events to service_role;
grant select on public.shop_whatsapp_numbers, public.ledger_entries, public.sale_drafts to authenticated;

-- Live dashboard updates when a sale arrives from WhatsApp.
do $$ begin
  alter publication supabase_realtime add table public.ledger_entries;
exception when others then null; end $$;
