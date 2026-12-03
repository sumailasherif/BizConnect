-- WhatsApp bookkeeper · learned words per shop
-- When a merchant confirms a "close" guess, or teaches the bot ("ti kafe = iced coffee"),
-- the phrase is remembered for that shop only, so next time it matches straight away.

create table if not exists public.shop_item_aliases (
  shop_id uuid not null references public.shops (id) on delete cascade,
  phrase text not null check (char_length(phrase) between 2 and 80),
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (shop_id, phrase)
);

alter table public.shop_item_aliases enable row level security;

drop policy if exists "aliases: owner reads" on public.shop_item_aliases;
create policy "aliases: owner reads" on public.shop_item_aliases for select to authenticated
  using (exists (select 1 from public.shops s where s.id = shop_id and s.owner_id = (select auth.uid())));

grant all on public.shop_item_aliases to service_role;
grant select on public.shop_item_aliases to authenticated;
