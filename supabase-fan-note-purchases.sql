alter table public.hanako_fan_profiles
 add column if not exists note_purchases jsonb not null default '[]'::jsonb check (jsonb_typeof(note_purchases)='array' and jsonb_array_length(note_purchases)<=50),
 add column if not exists note_purchase_ignored_ids text[] not null default '{}';

-- Existing service-only table access and owner-only Edge Function actions remain unchanged.
