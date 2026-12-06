alter table public.hanako_reply_settings
 add column if not exists daily_mode boolean not null default false,
 add column if not exists daily_effective_mode text check (daily_effective_mode in ('normal','instant','relaxed'));

create or replace function public.hanako_reply_daily_speed(at_time timestamptz default now())
returns text language sql stable set search_path='' as $$
 select case
  when (at_time at time zone 'Asia/Tokyo')::time >= time '06:15' and (at_time at time zone 'Asia/Tokyo')::time < time '08:00' then 'instant'
  when (at_time at time zone 'Asia/Tokyo')::time >= time '13:00' and (at_time at time zone 'Asia/Tokyo')::time < time '18:00' then 'relaxed'
  else 'normal' end
$$;
revoke all on function public.hanako_reply_daily_speed(timestamptz) from public;
grant execute on function public.hanako_reply_daily_speed(timestamptz) to authenticated,service_role;

create or replace function public.hanako_reply_set_daily_speed()
returns trigger language plpgsql set search_path='' as $$
begin
 new.daily_effective_mode:=case when new.daily_mode then public.hanako_reply_daily_speed() else null end;
 return new;
end $$;
create or replace trigger hanako_reply_daily_speed_set
 before insert or update of daily_mode,delay_mode,daily_effective_mode on public.hanako_reply_settings
 for each row execute function public.hanako_reply_set_daily_speed();

create or replace function public.hanako_reply_assign_due()
returns trigger language plpgsql set search_path='' as $$
declare speed text;
begin
 if not new.is_owner and new.reply_due_at is null then
  select case when pinned_post_enabled and pinned_post_id=new.post_id then 'relaxed'
   when daily_mode then public.hanako_reply_daily_speed() else delay_mode end
  into speed from public.hanako_reply_settings where user_id=new.user_id;
  new.reply_due_at:=new.commented_at+make_interval(secs=>case when speed='instant' then 180 when speed='relaxed' then 3600+floor(random()*3601)::integer else 300+floor(random()*2401)::integer end);
 end if;
 return new;
end $$;

create or replace function public.hanako_reply_reschedule_speed()
returns trigger language plpgsql set search_path='' as $$
declare speed text:=coalesce(new.daily_effective_mode,new.delay_mode);
 old_speed text:=coalesce(old.daily_effective_mode,old.delay_mode);
 pin_changed boolean:=new.pinned_post_enabled is distinct from old.pinned_post_enabled or new.pinned_post_id is distinct from old.pinned_post_id;
begin
 if speed is distinct from old_speed or pin_changed then
  update public.hanako_reply_comments c
  set reply_due_at=c.commented_at+make_interval(secs=>case
   when new.pinned_post_enabled and new.pinned_post_id=c.post_id then 3600+floor(random()*3601)::integer
   when speed='instant' then 180 when speed='relaxed' then 3600+floor(random()*3601)::integer
   else 300+floor(random()*2401)::integer end)
  where c.user_id=new.user_id and not c.is_owner and c.status in ('pending','failed')
   and c.container_id is null and c.reply_id is null
   and ((speed is distinct from old_speed and (not new.pinned_post_enabled or c.post_id is distinct from new.pinned_post_id))
    or (pin_changed and (c.post_id=new.pinned_post_id or c.post_id=old.pinned_post_id)));
 end if;
 return new;
end $$;
create or replace trigger hanako_reply_speed_changed
 after update of delay_mode,daily_mode,daily_effective_mode,pinned_post_enabled,pinned_post_id on public.hanako_reply_settings
 for each row execute function public.hanako_reply_reschedule_speed();

select cron.schedule('hanako-threads-daily-speed','* * * * *',
 $job$update public.hanako_reply_settings set daily_effective_mode=public.hanako_reply_daily_speed()
 where daily_mode and daily_effective_mode is distinct from public.hanako_reply_daily_speed();$job$);
