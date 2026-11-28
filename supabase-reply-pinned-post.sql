alter table public.hanako_reply_settings
 add column if not exists pinned_post_enabled boolean not null default false,
 add column if not exists pinned_post_url text not null default '',
 add column if not exists pinned_post_id text,
 add column if not exists pinned_post_text text not null default '',
 add column if not exists pinned_started_at timestamptz;

create or replace function public.hanako_reply_assign_due()
returns trigger language plpgsql set search_path='' as $$
declare speed text;
begin
 if not new.is_owner and new.reply_due_at is null then
  select case when pinned_post_enabled and pinned_post_id=new.post_id then 'relaxed' else delay_mode end
  into speed from public.hanako_reply_settings where user_id=new.user_id;
  new.reply_due_at:=new.commented_at+make_interval(secs=>case when speed='instant' then 180 when speed='relaxed' then 3600+floor(random()*3601)::integer else 300+floor(random()*2401)::integer end);
 end if;
 return new;
end $$;

create or replace function public.hanako_reply_reschedule_speed()
returns trigger language plpgsql set search_path='' as $$
begin
 if new.delay_mode is distinct from old.delay_mode
 or new.pinned_post_enabled is distinct from old.pinned_post_enabled
 or new.pinned_post_id is distinct from old.pinned_post_id then
  update public.hanako_reply_comments c
  set reply_due_at=c.commented_at+make_interval(secs=>case
   when new.pinned_post_enabled and new.pinned_post_id=c.post_id then 3600+floor(random()*3601)::integer
   when new.delay_mode='instant' then 180
   when new.delay_mode='relaxed' then 3600+floor(random()*3601)::integer
   else 300+floor(random()*2401)::integer end)
  where c.user_id=new.user_id and not c.is_owner and c.status in ('pending','failed')
   and c.container_id is null and c.reply_id is null
   and (new.delay_mode is distinct from old.delay_mode or c.post_id=new.pinned_post_id or c.post_id=old.pinned_post_id);
 end if;
 return new;
end $$;
create or replace trigger hanako_reply_speed_changed
 after update of delay_mode,pinned_post_enabled,pinned_post_id on public.hanako_reply_settings
 for each row execute function public.hanako_reply_reschedule_speed();
