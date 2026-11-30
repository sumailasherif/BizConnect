-- Bazar: products, stock, bookings, reviews, Quick-Sell and unclaimed real SME listings.
-- Run in Supabase → SQL Editor AFTER setup-shops.sql and setup-orders.sql. Safe to run more than once.
--
-- Shared database: this file only creates or changes Bazar's own objects
-- (shops, products, bookings, reviews, quick_sell_listings, orders.review_token and
-- functions named bazar_*). It never touches profiles or the other app's tables.

begin;

-- ───────────────────────── Shops: unclaimed listings + business settings ─────────────────────────
-- A real SME can be listed before it signs up (owner_id null = "unclaimed").
alter table public.shops alter column owner_id drop not null;
alter table public.shops alter column whatsapp_phone drop not null;

alter table public.shops add column if not exists phone text
  check (phone is null or phone ~ '^\+230[0-9]{7,8}$');
alter table public.shops add column if not exists town text
  check (town is null or char_length(btrim(town)) between 2 and 80);
alter table public.shops add column if not exists source text not null default 'signup'
  check (source in ('signup', 'sme_directory', 'web', 'demo'));
alter table public.shops add column if not exists source_url text
  check (source_url is null or char_length(source_url) <= 500);
alter table public.shops add column if not exists business_type text not null default 'products'
  check (business_type in ('products', 'services', 'both'));
alter table public.shops add column if not exists vat_registered boolean not null default false;
alter table public.shops add column if not exists vat_number text
  check (vat_number is null or char_length(vat_number) <= 30);
alter table public.shops add column if not exists availability jsonb not null default '{}'::jsonb;
alter table public.shops add column if not exists is_open boolean not null default true;
alter table public.shops add column if not exists seed boolean not null default false;

create index if not exists shops_seed_idx on public.shops (seed) where seed;

-- Owners may edit their own settings (verification, ratings, source and seed stay server-only)
grant insert (owner_id, name, slug, description, category_id, whatsapp_phone, phone, town,
              district, address, logo_url, cover_url, delivery_options,
              business_type, vat_registered, vat_number, availability, is_open)
  on public.shops to authenticated;
grant update (name, slug, description, category_id, whatsapp_phone, phone, town,
              district, address, logo_url, cover_url, delivery_options,
              business_type, vat_registered, vat_number, availability, is_open)
  on public.shops to authenticated;

-- Small helper: does the signed-in user own this shop?
create or replace function public.bazar_owns_shop(p_shop_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.shops s
    where s.id = p_shop_id and s.owner_id is not null and s.owner_id = (select auth.uid())
  );
$$;
revoke all on function public.bazar_owns_shop(uuid) from public;
grant execute on function public.bazar_owns_shop(uuid) to authenticated, service_role;

-- ───────────────────────── Products & services (with stock and cost price) ─────────────────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  kind text not null default 'product' check (kind in ('product', 'service')),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  description text check (description is null or char_length(description) <= 1000),
  category text check (category is null or char_length(category) <= 60),
  price_mur numeric(10, 2) not null check (price_mur >= 0),
  cost_price_mur numeric(10, 2) check (cost_price_mur is null or cost_price_mur >= 0),
  stock integer check (stock is null or stock >= 0),            -- null = not tracked (e.g. services)
  low_stock_alert integer not null default 5 check (low_stock_alert >= 0),
  visible boolean not null default true,
  image_url text check (image_url is null or char_length(image_url) <= 500),
  duration_min integer check (duration_min is null or duration_min between 5 and 600),
  payment_mode text check (payment_mode is null or payment_mode in ('pay_at_shop', 'mcb_juice')),
  is_example boolean not null default false,                    -- placeholder item on an unclaimed shop
  sort_order integer not null default 0,
  seed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_shop_id_idx on public.products (shop_id, sort_order);
create index if not exists products_seed_idx on public.products (seed) where seed;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.bazar_set_updated_at();

alter table public.products enable row level security;
drop policy if exists "bazar: public reads listed products" on public.products;
create policy "bazar: public reads listed products" on public.products
  for select to anon, authenticated
  using (visible and (stock is null or stock > 0));
drop policy if exists "bazar: owner reads own products" on public.products;
create policy "bazar: owner reads own products" on public.products
  for select to authenticated using (public.bazar_owns_shop(shop_id));
drop policy if exists "bazar: owner adds products" on public.products;
create policy "bazar: owner adds products" on public.products
  for insert to authenticated with check (public.bazar_owns_shop(shop_id));
drop policy if exists "bazar: owner edits products" on public.products;
create policy "bazar: owner edits products" on public.products
  for update to authenticated
  using (public.bazar_owns_shop(shop_id)) with check (public.bazar_owns_shop(shop_id));
drop policy if exists "bazar: owner removes products" on public.products;
create policy "bazar: owner removes products" on public.products
  for delete to authenticated using (public.bazar_owns_shop(shop_id));

-- Cost price is private: the public column list leaves it out (owners get it through the server API)
revoke all on public.products from anon, authenticated;
grant select (id, shop_id, kind, name, description, category, price_mur, stock, low_stock_alert, visible,
              image_url, duration_min, payment_mode, is_example, sort_order, created_at, updated_at)
  on public.products to anon, authenticated;
grant insert (shop_id, kind, name, description, category, price_mur, cost_price_mur, stock, low_stock_alert,
              visible, image_url, duration_min, payment_mode, sort_order)
  on public.products to authenticated;
grant update (kind, name, description, category, price_mur, cost_price_mur, stock, low_stock_alert,
              visible, image_url, duration_min, payment_mode, sort_order)
  on public.products to authenticated;
grant delete on public.products to authenticated;
grant all on public.products to service_role;

-- ───────────────────────── Bookings (service appointments) ─────────────────────────
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_no text not null unique,
  shop_id uuid not null references public.shops (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  service_name text not null check (char_length(btrim(service_name)) between 2 and 120),
  customer_id uuid references auth.users (id) on delete set null,
  customer_name text not null check (char_length(btrim(customer_name)) between 2 and 100),
  customer_phone text not null check (char_length(btrim(customer_phone)) between 7 and 20),
  starts_at timestamptz not null,
  duration_min integer not null default 60 check (duration_min between 5 and 600),
  price_mur numeric(10, 2) not null default 0 check (price_mur >= 0),
  payment_mode text not null default 'pay_at_shop' check (payment_mode in ('pay_at_shop', 'mcb_juice')),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'paid')),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled', 'no_show')),
  notes text check (notes is null or char_length(notes) <= 500),
  review_token text unique,
  seed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists bookings_shop_starts_idx on public.bookings (shop_id, starts_at);
create index if not exists bookings_seed_idx on public.bookings (seed) where seed;

drop trigger if exists bookings_set_updated_at on public.bookings;
create trigger bookings_set_updated_at
  before update on public.bookings
  for each row execute function public.bazar_set_updated_at();

alter table public.bookings enable row level security;
drop policy if exists "bazar: owner reads shop bookings" on public.bookings;
create policy "bazar: owner reads shop bookings" on public.bookings
  for select to authenticated using (public.bazar_owns_shop(shop_id));
drop policy if exists "bazar: customer reads own bookings" on public.bookings;
create policy "bazar: customer reads own bookings" on public.bookings
  for select to authenticated using (customer_id = (select auth.uid()));
drop policy if exists "bazar: owner updates shop bookings" on public.bookings;
create policy "bazar: owner updates shop bookings" on public.bookings
  for update to authenticated
  using (public.bazar_owns_shop(shop_id)) with check (public.bazar_owns_shop(shop_id));

revoke all on public.bookings from anon, authenticated;
grant select on public.bookings to authenticated;
grant update (status, payment_status, starts_at, notes) on public.bookings to authenticated;
grant all on public.bookings to service_role;   -- new bookings are created by the server API

-- ───────────────────────── Verified reviews (1 per order / booking) ─────────────────────────
alter table public.orders add column if not exists review_token text unique;
alter table public.orders add column if not exists stock_deducted boolean not null default false;

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops (id) on delete cascade,
  order_id uuid unique references public.orders (id) on delete set null,
  booking_id uuid unique references public.bookings (id) on delete set null,
  rating smallint not null check (rating between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 500),
  reviewer_name text check (reviewer_name is null or char_length(btrim(reviewer_name)) between 1 and 60),
  seed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists reviews_shop_idx on public.reviews (shop_id, created_at desc);
create index if not exists reviews_seed_idx on public.reviews (seed) where seed;

alter table public.reviews enable row level security;
drop policy if exists "bazar: public reads reviews" on public.reviews;
create policy "bazar: public reads reviews" on public.reviews
  for select to anon, authenticated using (true);
revoke all on public.reviews from anon, authenticated;
grant select (id, shop_id, rating, comment, reviewer_name, created_at) on public.reviews to anon, authenticated;
grant all on public.reviews to service_role;   -- only the server writes reviews, after checking the review link

-- Keep shops.rating_avg / rating_count in step with real reviews
create or replace function public.bazar_refresh_shop_rating()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_shop uuid := coalesce(new.shop_id, old.shop_id);
begin
  update public.shops s
     set rating_avg = coalesce((select round(avg(r.rating)::numeric, 1) from public.reviews r where r.shop_id = v_shop), 0),
         rating_count = (select count(*) from public.reviews r where r.shop_id = v_shop)
   where s.id = v_shop;
  return null;
end;
$$;
revoke all on function public.bazar_refresh_shop_rating() from public;

drop trigger if exists reviews_refresh_shop_rating on public.reviews;
create trigger reviews_refresh_shop_rating
  after insert or update or delete on public.reviews
  for each row execute function public.bazar_refresh_shop_rating();

-- ───────────────────────── Quick-Sell (pre-loved items, cash on meetup only) ─────────────────────────
create table if not exists public.quick_sell_listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references auth.users (id) on delete cascade,
  seller_name text not null check (char_length(btrim(seller_name)) between 2 and 60),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  description text check (description is null or char_length(description) <= 1500),
  category text not null default 'other' check (char_length(category) <= 40),
  condition text not null default 'used' check (condition in ('new', 'like_new', 'used')),
  price_mur numeric(10, 2) not null check (price_mur >= 0),
  district public.mu_district not null,
  town text check (town is null or char_length(btrim(town)) between 2 and 80),
  photos jsonb not null default '[]'::jsonb,
  whatsapp_phone text check (whatsapp_phone is null or whatsapp_phone ~ '^\+2305[0-9]{7}$'),
  payment text not null default 'cash_on_meetup' check (payment = 'cash_on_meetup'),
  status text not null default 'active' check (status in ('active', 'sold', 'removed')),
  seed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quick_sell_active_idx on public.quick_sell_listings (status, created_at desc);
create index if not exists quick_sell_seed_idx on public.quick_sell_listings (seed) where seed;

drop trigger if exists quick_sell_set_updated_at on public.quick_sell_listings;
create trigger quick_sell_set_updated_at
  before update on public.quick_sell_listings
  for each row execute function public.bazar_set_updated_at();

alter table public.quick_sell_listings enable row level security;
drop policy if exists "bazar: public reads active quick-sell" on public.quick_sell_listings;
create policy "bazar: public reads active quick-sell" on public.quick_sell_listings
  for select to anon, authenticated using (status = 'active' or seller_id = (select auth.uid()));
drop policy if exists "bazar: seller adds quick-sell" on public.quick_sell_listings;
create policy "bazar: seller adds quick-sell" on public.quick_sell_listings
  for insert to authenticated with check (seller_id = (select auth.uid()));
drop policy if exists "bazar: seller edits quick-sell" on public.quick_sell_listings;
create policy "bazar: seller edits quick-sell" on public.quick_sell_listings
  for update to authenticated
  using (seller_id = (select auth.uid())) with check (seller_id = (select auth.uid()));

revoke all on public.quick_sell_listings from anon, authenticated;
grant select on public.quick_sell_listings to anon, authenticated;
grant insert (seller_id, seller_name, title, description, category, condition, price_mur, district, town, photos, whatsapp_phone)
  on public.quick_sell_listings to authenticated;
grant update (title, description, category, condition, price_mur, district, town, photos, whatsapp_phone, status)
  on public.quick_sell_listings to authenticated;
grant all on public.quick_sell_listings to service_role;

commit;

notify pgrst, 'reload schema';

-- Check: each line should say true
select
  exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'products') as products_ok,
  exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'bookings') as bookings_ok,
  exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'reviews') as reviews_ok,
  exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = 'quick_sell_listings') as quick_sell_ok,
  exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'shops' and column_name = 'business_type') as shops_ok;
