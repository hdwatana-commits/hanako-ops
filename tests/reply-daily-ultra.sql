-- No public messages or persistent fixtures: all changes are rolled back.
begin;
do $test$
declare boundary record;
begin
 for boundary in select * from (values
  ('06:14:59.999','normal'),('06:15:00','ultra_instant'),('06:39:59.999','ultra_instant'),
  ('06:40:00','instant'),('07:59:59.999','instant'),('08:00:00','normal'),
  ('13:00:00','relaxed'),('18:00:00','normal')) v(at_time,expected)
 loop
  if public.hanako_reply_daily_speed(('2026-12-13 '||boundary.at_time||'+09')::timestamptz)<>boundary.expected then
   raise exception 'Daily mode boundary failed at %',boundary.at_time;
  end if;
 end loop;
end $test$;

-- A transaction-local clock fixture exercises both triggers at a simulated
-- early-morning time. Other sessions keep seeing the committed function.
create or replace function public.hanako_reply_daily_speed(at_time timestamptz default now())
returns text language sql stable set search_path to '' as $function$
 select 'ultra_instant'::text
$function$;
do $test$
declare owner_uuid uuid; pin_due timestamptz; ultra_due timestamptz;
begin
 select user_id into strict owner_uuid from public.hanako_reply_settings limit 1;
 update public.hanako_reply_settings set daily_mode=false,delay_mode='normal',
  pinned_post_enabled=true,pinned_post_id='_ultra_test_pin' where user_id=owner_uuid;
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status)
 values(owner_uuid,'_ultra_test_existing','_ultra_test_post','_ultra_test_user','test',now(),false,'pending'),
       (owner_uuid,'_ultra_test_pin_comment','_ultra_test_pin','_ultra_test_user','test',now(),false,'pending');
 select reply_due_at into pin_due from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_ultra_test_pin_comment';
 if not exists(select 1 from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_ultra_test_pin_comment' and reply_due_at-commented_at between interval '1 hour' and interval '2 hours') then
  raise exception 'Pinned delay is not relaxed';
 end if;
 update public.hanako_reply_settings set daily_mode=true where user_id=owner_uuid;
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status)
 values(owner_uuid,'_ultra_test_new','_ultra_test_post','_ultra_test_user','test',now(),false,'pending');
 if (select count(*) from public.hanako_reply_comments where user_id=owner_uuid and comment_id in ('_ultra_test_existing','_ultra_test_new') and reply_due_at-commented_at=interval '30 seconds')<>2 then
  raise exception 'New and rescheduled comments must both wait 30 seconds';
 end if;
 if pin_due is distinct from (select reply_due_at from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_ultra_test_pin_comment') then
  raise exception 'Daily speed transition must not rerandomize pinned delay';
 end if;
 select reply_due_at into ultra_due from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_ultra_test_new';
 update public.hanako_reply_settings set daily_mode=true where user_id=owner_uuid;
 if ultra_due is distinct from (select reply_due_at from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_ultra_test_new') then
  raise exception 'Unchanged mode must not reschedule';
 end if;
 update public.hanako_reply_settings set daily_mode=false,delay_mode='instant' where user_id=owner_uuid;
 if exists(select 1 from public.hanako_reply_comments where user_id=owner_uuid and comment_id in ('_ultra_test_existing','_ultra_test_new') and reply_due_at-commented_at<>interval '3 minutes') then
  raise exception 'Manual instant delay must remain 3 minutes';
 end if;
 if pin_due is distinct from (select reply_due_at from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_ultra_test_pin_comment') then
  raise exception 'Manual speed transition must not rerandomize pinned delay';
 end if;
end $test$;
rollback;
