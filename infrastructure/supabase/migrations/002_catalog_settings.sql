-- Global availability. Apply after 001_profiles.sql; only the backend service role may write.
create table if not exists public.gamepet_catalog_settings (
 id text primary key check (id = 'catalog'),
 revision bigint not null default 0 check (revision >= 0),
 disabled jsonb not null default '[]'::jsonb check (jsonb_typeof(disabled) = 'array')
);
insert into public.gamepet_catalog_settings(id) values ('catalog') on conflict do nothing;
alter table public.gamepet_catalog_settings enable row level security;
revoke all on public.gamepet_catalog_settings from anon, authenticated;
grant select,insert,update on public.gamepet_catalog_settings to service_role;
