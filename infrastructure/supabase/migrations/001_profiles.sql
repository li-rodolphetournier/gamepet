-- Run in a new Supabase project only after verifying configuration.
-- REST access is restricted to the service_role used by the GamePet API.
create table if not exists public.gamepet_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision >= 0),
 profile jsonb not null,
 receipts jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.gamepet_profiles enable row level security;
revoke all on public.gamepet_profiles from anon, authenticated;
grant select,insert,update,delete on public.gamepet_profiles to service_role;
-- Do not create a permissive user policy: no client-side credit or inventory writes.
