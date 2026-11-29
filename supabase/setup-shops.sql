-- Bazar: add shop categories and shops to a database shared with another app.
-- Run in Supabase → SQL Editor. Safe to run more than once.
--
-- It only creates new things (two tables, three types, two "bazar_" functions).
-- It does not change profiles or any other existing table or function.
-- A brand-new, empty project should use supabase/migrations/ instead.

begin;

create schema if not exists extensions;
create extension if not exists postgis with schema extensions;

do $$ begin
  create type public.category_type as enum ('product', 'service');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.verification_status as enum ('pending', 'verified', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.mu_district as enum (
    'port_louis', 'pamplemousses', 'riviere_du_rempart', 'flacq', 'grand_port',
    'savanne', 'black_river', 'plaines_wilhems', 'moka'
  );
exception when duplicate_object then null; end $$;

create or replace function public.bazar_set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.bazar_is_reserved_slug(value text)
returns boolean language sql immutable set search_path = '' as $$
  select value = any (array[
    'admin', 'api', 'app', 'auth', 'bazar', 'dashboard', 'help', 'login',
    'logout', 'new', 'onboarding', 'privacy', 'settings', 'shop', 'shops',
    'signup', 'support', 'terms', 'www'
  ]);
$$;

-- Categories: anyone can read, only server code can change them
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_en text not null,
  name_fr text not null,
  name_mfe text not null,
  parent_id uuid references public.categories (id) on delete restrict,
  type public.category_type not null default 'product',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists categories_parent_id_idx on public.categories (parent_id);

drop trigger if exists categories_set_updated_at on public.categories;
create trigger categories_set_updated_at
  before update on public.categories
  for each row execute function public.bazar_set_updated_at();

alter table public.categories enable row level security;
drop policy if exists "categories: public read" on public.categories;
create policy "categories: public read" on public.categories
  for select to anon, authenticated using (true);

revoke all on public.categories from anon, authenticated;
grant select on public.categories to anon, authenticated;
grant all on public.categories to service_role;

insert into public.categories (slug, name_en, name_fr, name_mfe, type, sort_order) values
  ('cakes-snacks',     'Cakes & snacks',          'Gâteaux et snacks',        'Gato ek gajak',          'product', 10),
  ('home-cooked-food', 'Home-cooked meals',        'Plats faits maison',       'Manze lakaz',            'product', 20),
  ('drinks',           'Drinks & juices',          'Boissons et jus',          'Bwason ek ji',           'product', 30),
  ('fruit-veg',        'Fruit, veg & groceries',   'Fruits, légumes, épicerie','Fri, legim ek komisio', 'product', 40),
  ('pickles-sauces',   'Pickles, achards & sauces','Achards, piments, sauces', 'Asar, piman ek sos',     'product', 50),
  ('fashion',          'Clothes & fashion',        'Vêtements et mode',        'Linz ek lamod',          'product', 60),
  ('beauty',           'Beauty & personal care',   'Beauté et soins',          'Labote ek swin',         'product', 70),
  ('crafts',           'Crafts & handmade',        'Artisanat',                'Lartizana',              'product', 80),
  ('home-garden',      'Home & garden',            'Maison et jardin',         'Lakaz ek zardin',        'product', 90),
  ('kids-baby',        'Kids & baby',              'Enfants et bébés',         'Zanfan ek baba',         'product', 100),
  ('electronics',      'Phones & electronics',     'Téléphones et électronique','Portab ek elektronik', 'product', 110),
  ('flowers-gifts',    'Flowers & gifts',          'Fleurs et cadeaux',        'Fler ek kado',           'product', 120),
  ('other-products',   'Other products',           'Autres produits',          'Lot prodwi',             'product', 990),
  ('catering',         'Catering & events',        'Traiteur et événements',   'Traiter ek levennman',   'service', 1010),
  ('repairs',          'Repairs',                  'Réparations',              'Reparasion',             'service', 1020),
  ('hair-beauty-svc',  'Hair & beauty services',   'Coiffure et esthétique',   'Kwafir ek estetik',      'service', 1030),
  ('tutoring',         'Tutoring & lessons',       'Cours et soutien scolaire','Leson priye',            'service', 1040),
  ('other-services',   'Other services',           'Autres services',          'Lot servis',             'service', 1990)
on conflict (slug) do nothing;

-- Shops: public to view, each owner writes only their own
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 2 and 60),
  slug text not null unique
    check (slug ~ '^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$' and not public.bazar_is_reserved_slug(slug)),
  description text check (char_length(description) <= 500),
  category_id uuid references public.categories (id) on delete set null,
  whatsapp_phone text not null check (whatsapp_phone ~ '^\+2305[0-9]{7}$'),
  district public.mu_district not null,
  address text check (char_length(address) <= 200),
  location extensions.geography (point, 4326),
  h3_index text,
  logo_url text,
  cover_url text,
  verification_status public.verification_status not null default 'pending',
  rating_avg numeric(2, 1) not null default 0 check (rating_avg between 0 and 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  delivery_options jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists shops_category_id_idx on public.shops (category_id);
create index if not exists shops_location_idx on public.shops using gist (location);

drop trigger if exists shops_set_updated_at on public.shops;
create trigger shops_set_updated_at
  before update on public.shops
  for each row execute function public.bazar_set_updated_at();

alter table public.shops enable row level security;
drop policy if exists "shops: public read" on public.shops;
create policy "shops: public read" on public.shops
  for select to anon, authenticated using (true);
drop policy if exists "shops: owner creates own" on public.shops;
create policy "shops: owner creates own" on public.shops
  for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists "shops: owner updates own" on public.shops;
create policy "shops: owner updates own" on public.shops
  for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

-- Owners can never set verification, ratings or location themselves
revoke all on public.shops from anon, authenticated;
grant select on public.shops to anon, authenticated;
grant insert (owner_id, name, slug, description, category_id, whatsapp_phone,
              district, address, logo_url, cover_url, delivery_options)
  on public.shops to authenticated;
grant update (name, slug, description, category_id, whatsapp_phone,
              district, address, logo_url, cover_url, delivery_options)
  on public.shops to authenticated;
grant all on public.shops to service_role;

commit;

notify pgrst, 'reload schema';

-- Check: should show 18
select count(*) as categories from public.categories;
