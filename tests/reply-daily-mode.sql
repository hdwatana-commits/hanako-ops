begin;
do $$
declare owner_uuid uuid; speed text; pin_due timestamptz; old_due timestamptz; v record;
begin
 for v in select * from (values
  ('06:14','normal'),('06:15','instant'),('07:59','instant'),('08:00','normal'),
  ('12:59','normal'),('13:00','relaxed'),('17:59','relaxed'),('18:00','normal'),('00:00','normal')) t(clock,expected)
 loop
  if public.hanako_reply_daily_speed(('2026-12-07 '||v.clock||'+09')::timestamptz)<>v.expected then raise exception 'Boundary failed: %',v.clock;end if;
 end loop;
 select user_id into strict owner_uuid from public.hanako_reply_settings;
 update public.hanako_reply_settings set daily_mode=false,delay_mode='instant',pinned_post_enabled=true,pinned_post_id='_daily_pin_test' where user_id=owner_uuid;
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status)
 values(owner_uuid,'_daily_test_pin','_daily_pin_test','_daily_test','test',now(),false,'pending');
 select reply_due_at into pin_due from public.hanako_reply_comments where user_id=owner_uuid and comment_id='_daily_test_pin';
 if not exists(select 1 from public.hanako_reply_comments where comment_id='_daily_test_pin' and reply_due_at-commented_at between interval '1 hour' and interval '2 hours') then raise exception 'Pin delay';end if;
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status)
 select owner_uuid,'_daily_test_'||n,'_daily_normal_test','_daily_test','test',now(),false,'pending' from generate_series(1,100)n;
 if exists(select 1 from public.hanako_reply_comments where username='_daily_test' and post_id='_daily_normal_test' and reply_due_at-commented_at<>interval '3 minutes') then raise exception 'Manual instant';end if;
 update public.hanako_reply_settings set daily_mode=true where user_id=owner_uuid;
 speed:=public.hanako_reply_daily_speed();
 if not exists(select 1 from public.hanako_reply_settings where user_id=owner_uuid and daily_effective_mode=speed and delay_mode='instant') then raise exception 'Daily effective or manual preservation';end if;
 if exists(select 1 from public.hanako_reply_comments where username='_daily_test' and post_id='_daily_normal_test' and not(case speed
  when 'instant' then reply_due_at-commented_at=interval '3 minutes'
  when 'relaxed' then reply_due_at-commented_at between interval '1 hour' and interval '2 hours'
  else reply_due_at-commented_at between interval '5 minutes' and interval '45 minutes' end)) then raise exception 'Daily pending reschedule';end if;
 select reply_due_at into old_due from public.hanako_reply_comments where comment_id='_daily_test_1';
 update public.hanako_reply_settings set daily_mode=true where user_id=owner_uuid;
 if old_due is distinct from (select reply_due_at from public.hanako_reply_comments where comment_id='_daily_test_1') then raise exception 'Rerandomized without speed change';end if;
 if pin_due is distinct from (select reply_due_at from public.hanako_reply_comments where comment_id='_daily_test_pin') then raise exception 'Pin changed with daily speed';end if;
 update public.hanako_reply_settings set daily_mode=false where user_id=owner_uuid;
 if exists(select 1 from public.hanako_reply_comments where username='_daily_test' and post_id='_daily_normal_test' and reply_due_at-commented_at<>interval '3 minutes') then raise exception 'Manual restoration';end if;
 if exists(select 1 from public.hanako_reply_settings where user_id=owner_uuid and daily_effective_mode is not null) then raise exception 'Daily override not cleared';end if;
end $$;
rollback;
