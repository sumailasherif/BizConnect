-- Bazar: make Cart, Checkout & Live Order Tracking tables in Supabase.
-- Run in Supabase → SQL Editor. Safe to run more than once.

begin;

-- Uses Bazar's own trigger helper (created by setup-shops.sql). Never redefine a generic
-- name like public.set_updated_at(): this database is shared with another app.
create or replace function public.bazar_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  tracking_token text not null unique,
  shop_id uuid,
  shop_slug text not null check (char_length(btrim(shop_slug)) between 1 and 80),
  shop_name text not null check (char_length(btrim(shop_name)) between 1 and 120),
  buyer_id uuid references auth.users (id) on delete set null,
  buyer_name text not null check (char_length(btrim(buyer_name)) between 2 and 100),
  buyer_phone text not null check (char_length(btrim(buyer_phone)) between 7 and 20),
  buyer_email text check (buyer_email is null or char_length(buyer_email) <= 254),
  channel text not null default 'shop_link'
    check (channel in ('shop_link', 'marketplace', 'whatsapp', 'facebook', 'instagram', 'manual')),
  status text not null default 'new'
    check (status in ('new', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'completed', 'cancelled')),
  fulfillment_method text not null default 'delivery'
    check (fulfillment_method in ('delivery', 'pickup')),
  delivery_tier text not null default 'express'
    check (delivery_tier in ('express', 'standard', 'pickup')),
  district text not null default 'port_louis',
  town text not null check (char_length(btrim(town)) between 2 and 100),
  street_address text check (street_address is null or char_length(street_address) <= 300),
  notes text check (notes is null or char_length(notes) <= 500),
  payment_method text not null default 'cash_on_delivery'
    check (payment_method in ('cash_on_delivery', 'mcb_juice', 'card_on_delivery')),
  payment_reference text check (payment_reference is null or char_length(payment_reference) <= 80),
  payment_status text not null default 'unpaid'
    check (payment_status in ('unpaid', 'pending_verification', 'paid')),
  subtotal_mur numeric(10, 2) not null check (subtotal_mur >= 0),
  delivery_fee_mur numeric(10, 2) not null default 0 check (delivery_fee_mur >= 0),
  total_mur numeric(10, 2) not null check (total_mur >= 0),
  rider_info text check (rider_info is null or char_length(rider_info) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_buyer_id_idx on public.orders (buyer_id, created_at desc);
create index if not exists orders_shop_id_idx on public.orders (shop_id, created_at desc);
create index if not exists orders_shop_slug_idx on public.orders (shop_slug, created_at desc);

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
  before update on public.orders
  for each row execute function public.bazar_set_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  shop_slug text not null,
  shop_name text not null,
  title_snapshot text not null check (char_length(btrim(title_snapshot)) between 1 and 160),
  image_url text,
  unit_price_mur numeric(10, 2) not null check (unit_price_mur >= 0),
  qty integer not null check (qty between 1 and 99),
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  status text not null,
  note text,
  actor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists order_events_order_id_idx on public.order_events (order_id, created_at asc);

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;

drop policy if exists "bazar: buyer reads own orders" on public.orders;
create policy "bazar: buyer reads own orders" on public.orders
  for select to authenticated
  using (buyer_id = (select auth.uid()));

drop policy if exists "bazar: buyer reads own order items" on public.order_items;
create policy "bazar: buyer reads own order items" on public.order_items
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_items.order_id and o.buyer_id = (select auth.uid())
  ));

drop policy if exists "bazar: buyer reads own order events" on public.order_events;
create policy "bazar: buyer reads own order events" on public.order_events
  for select to authenticated
  using (exists (
    select 1 from public.orders o
    where o.id = order_events.order_id and o.buyer_id = (select auth.uid())
  ));

grant select on public.orders, public.order_items, public.order_events to authenticated;
grant all on public.orders, public.order_items, public.order_events to service_role;

commit;

notify pgrst, 'reload schema';
