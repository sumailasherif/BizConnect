-- Resell verification: Face Check + National ID check run on the user's phone.
-- We keep NO photos, NO face data and NOT the ID number itself — only when the
-- person was verified and a one-way keyed fingerprint (HMAC) of the ID number,
-- so one National ID card cannot verify several accounts.
-- Only the server (secret key) writes these columns; users cannot set them.

alter table public.profiles add column if not exists resell_verified_at timestamptz;
alter table public.profiles add column if not exists resell_nic_hash text;

create unique index if not exists profiles_resell_nic_hash_key
  on public.profiles (resell_nic_hash)
  where resell_nic_hash is not null;

comment on column public.profiles.resell_verified_at is
  'When the user passed the on-device Face + National ID check for Resell. Null = not verified.';
comment on column public.profiles.resell_nic_hash is
  'HMAC-SHA256 of the normalised NIC number. The number itself, photos and face data are never stored.';

notify pgrst, 'reload schema';
