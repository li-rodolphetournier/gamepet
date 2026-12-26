-- Separate laboratory: no modifications to the balances or collections of players.
create table if not exists public.gamepet_admin_test_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 revision bigint not null check (revision >= 0),
 profile jsonb not null,
 receipts jsonb not null default '{}'::jsonb,
 updated_at timestamptz not null default now()
);
alter table public.gamepet_admin_test_profiles enable row level security;
revoke all on public.gamepet_admin_test_profiles from anon, authenticated;
grant select,insert,update,delete on public.gamepet_admin_test_profiles to service_role;
