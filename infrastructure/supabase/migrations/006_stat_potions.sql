alter table public.gamepet_catalog_settings
 add column if not exists disabled_potions jsonb not null default '[]'::jsonb check (jsonb_typeof(disabled_potions) = 'array'),
 add column if not exists disabled_potion_sales jsonb not null default '[]'::jsonb check (jsonb_typeof(disabled_potion_sales) = 'array');
