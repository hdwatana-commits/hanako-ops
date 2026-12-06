-- Run before deploying hanako-daily. The existing private photo bucket and JST scheduler are not modified.
begin;
create table if not exists public.hanako_room_morning_drafts (
  user_id uuid not null references auth.users (id) on delete cascade,
  local_date date not null,
  status text not null default 'processing' check (status in ('processing', 'ready', 'held')),
  reason text not null default '',
  source_post_id text not null default '',
  products jsonb not null default '[]'::jsonb check (jsonb_typeof(products) = 'array'),
  caption text not null default '' check (char_length(caption) <= 450),
  image_path text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, local_date),
  constraint room_morning_private_preview check (image_path = '' or image_path like user_id::text || '/room-drafts/%')
);
alter table public.hanako_room_morning_drafts enable row level security;
revoke all on public.hanako_room_morning_drafts from public, anon, authenticated;
grant select on public.hanako_room_morning_drafts to authenticated;
grant select, insert, update on public.hanako_room_morning_drafts to service_role;
drop policy if exists hanako_room_morning_owner on public.hanako_room_morning_drafts;
create policy hanako_room_morning_owner on public.hanako_room_morning_drafts
  for select to authenticated using ((select auth.uid()) = user_id);
create table if not exists public.hanako_room_morning_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  enabled boolean not null default false,
  start_jst time not null default '05:50' check (start_jst < '12:00')
);
alter table public.hanako_room_morning_settings enable row level security;
revoke all on public.hanako_room_morning_settings from public, anon, authenticated;
grant select, insert, update on public.hanako_room_morning_settings to authenticated;
grant select on public.hanako_room_morning_settings to service_role;
drop policy if exists hanako_room_morning_settings_owner on public.hanako_room_morning_settings;
create policy hanako_room_morning_settings_owner on public.hanako_room_morning_settings
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
commit;
