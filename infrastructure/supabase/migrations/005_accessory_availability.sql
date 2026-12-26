-- Optional field, old clients can still update catalog animal availability.
alter table public.gamepet_catalog_settings
 add column if not exists disabled_accessories jsonb not null default '[]'::jsonb
 check (jsonb_typeof(disabled_accessories) = 'array');
