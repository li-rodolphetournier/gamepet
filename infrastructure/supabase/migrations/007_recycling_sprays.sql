alter table public.gamepet_catalog_settings
 add column if not exists disabled_sprays jsonb not null default '[]'::jsonb check (jsonb_typeof(disabled_sprays) = 'array'),
 add column if not exists disabled_spray_sales jsonb not null default '[]'::jsonb check (jsonb_typeof(disabled_spray_sales) = 'array');
