-- Separate, versioned administrator configuration; no player profile rewrite.
create table if not exists public.gamepet_balance_settings (
 id text primary key check (id = 'balance'),
 revision bigint not null default 0 check (revision >= 0),
 config jsonb not null default '{"global":{},"categories":{},"animals":{}}'::jsonb check (jsonb_typeof(config) = 'object')
);
insert into public.gamepet_balance_settings(id) values ('balance') on conflict do nothing;
alter table public.gamepet_balance_settings enable row level security;
revoke all on public.gamepet_balance_settings from anon, authenticated;
grant select,insert,update on public.gamepet_balance_settings to service_role;
