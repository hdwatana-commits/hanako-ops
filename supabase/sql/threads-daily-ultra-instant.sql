-- Applied with Supabase apply_migration: threads_daily_ultra_instant.
-- Existing manual modes and pinned-post delays stay unchanged.
create or replace function public.hanako_reply_daily_speed(at_time timestamptz default now())
returns text language sql stable set search_path to '' as $function$
 select case
  when (at_time at time zone 'Asia/Tokyo')::time >= time '06:15' and (at_time at time zone 'Asia/Tokyo')::time < time '06:40' then 'ultra_instant'
  when (at_time at time zone 'Asia/Tokyo')::time >= time '06:40' and (at_time at time zone 'Asia/Tokyo')::time < time '08:00' then 'instant'
  when (at_time at time zone 'Asia/Tokyo')::time >= time '13:00' and (at_time at time zone 'Asia/Tokyo')::time < time '18:00' then 'relaxed'
  else 'normal' end
$function$;

alter table public.hanako_reply_settings
 drop constraint hanako_reply_settings_daily_effective_mode_check,
 add constraint hanako_reply_settings_daily_effective_mode_check
 check (daily_effective_mode in ('normal','instant','relaxed','ultra_instant'));

create or replace function public.hanako_reply_assign_due()
returns trigger language plpgsql set search_path to '' as $function$
declare speed text;
begin
 if not new.is_owner and new.reply_due_at is null then
  select case when pinned_post_enabled and pinned_post_id=new.post_id then 'relaxed'
   when daily_mode then public.hanako_reply_daily_speed() else delay_mode end
  into speed from public.hanako_reply_settings where user_id=new.user_id;
  new.reply_due_at:=new.commented_at+make_interval(secs=>case
   when speed='ultra_instant' then 30
   when speed='instant' then 180 when speed='relaxed' then 3600+floor(random()*3601)::integer
   else 300+floor(random()*2401)::integer end);
 end if;
 return new;
end $function$;

create or replace function public.hanako_reply_reschedule_speed()
returns trigger language plpgsql set search_path to '' as $function$
declare speed text:=coalesce(new.daily_effective_mode,new.delay_mode);
 old_speed text:=coalesce(old.daily_effective_mode,old.delay_mode);
 pin_changed boolean:=new.pinned_post_enabled is distinct from old.pinned_post_enabled or new.pinned_post_id is distinct from old.pinned_post_id;
begin
 if speed is distinct from old_speed or pin_changed then
  update public.hanako_reply_comments c
  set reply_due_at=c.commented_at+make_interval(secs=>case
   when new.pinned_post_enabled and new.pinned_post_id=c.post_id then 3600+floor(random()*3601)::integer
   when speed='ultra_instant' then 30
   when speed='instant' then 180 when speed='relaxed' then 3600+floor(random()*3601)::integer
   else 300+floor(random()*2401)::integer end)
  where c.user_id=new.user_id and not c.is_owner and c.status in ('pending','failed')
   and c.container_id is null and c.reply_id is null
   and ((speed is distinct from old_speed and (not new.pinned_post_enabled or c.post_id is distinct from new.pinned_post_id))
    or (pin_changed and (c.post_id=new.pinned_post_id or c.post_id=old.pinned_post_id)));
 end if;
 return new;
end $function$;

-- Reuse the existing authenticated dispatch without returning or copying its
-- credentials into source control. The Edge worker still owns the processing
-- lock and enforces working hours, weekdays, exclusions and duplicate checks.
do $setup$
declare worker_command text; gated_command text;
begin
 select command into strict worker_command from cron.job where jobname='hanako-threads-replies';
 if position('threads-replies' in worker_command)=0 or worker_command not ilike '%http_post%' then
  raise exception 'Existing Threads dispatch is not the expected worker';
 end if;
 gated_command:=format($job$
do $ultra_job$
begin
 if public.hanako_reply_daily_speed()='ultra_instant' then
  update public.hanako_reply_settings
   set daily_effective_mode='ultra_instant'
   where daily_mode and enabled and mode='auto' and daily_effective_mode is distinct from 'ultra_instant';
  if exists(select 1 from public.hanako_reply_settings
   where daily_mode and enabled and mode='auto' and (lease_until is null or lease_until<=now())) then
   execute %L;
  end if;
 end if;
end $ultra_job$;
$job$,worker_command);
 perform cron.schedule('hanako-threads-ultra-replies','30 seconds',gated_command);
end $setup$;

update public.hanako_reply_settings set daily_effective_mode=public.hanako_reply_daily_speed()
 where daily_mode and daily_effective_mode is distinct from public.hanako_reply_daily_speed();
