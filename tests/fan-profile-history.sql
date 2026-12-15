begin;
do $test$
declare owner_uuid uuid; actual_rows jsonb; expected_rows jsonb; health jsonb;
begin
 select user_id into strict owner_uuid from public.hanako_reply_settings limit 1;
 if has_function_privilege('anon','public.hanako_fan_profile_history(uuid,text)','EXECUTE')
  or has_function_privilege('authenticated','public.hanako_fan_profile_history(uuid,text)','EXECUTE')
  or not has_function_privilege('service_role','public.hanako_fan_profile_history(uuid,text)','EXECUTE') then
  raise exception 'Profile history must be restricted to service_role';
 end if;
 perform set_config('request.jwt.claims','{"role":"authenticated"}',true);
 begin
  perform public.hanako_fan_profile_history(owner_uuid,'jazzyc009');
  raise exception 'Non-service caller was not rejected';
 exception when insufficient_privilege then null;
 end;
 perform set_config('request.jwt.claims','{"role":"service_role"}',true);
 select coalesce(jsonb_agg(t order by t.commented_at desc,t.comment_id),'[]'::jsonb) into actual_rows
  from public.hanako_fan_profile_history(owner_uuid,'JAZZYC009') t;
 select coalesce(jsonb_agg(t order by t.commented_at desc,t.comment_id),'[]'::jsonb) into expected_rows from (
  select c.comment_id,c.comment_text,c.commented_at,c.is_owner,c.parent_id,c.post_id,c.post_text,c.username
  from public.hanako_reply_comments c where c.user_id=owner_uuid and not c.is_owner and lower(c.username)='jazzyc009'
  order by c.commented_at desc limit 200
 ) t;
 if actual_rows<>expected_rows or jsonb_array_length(actual_rows)<>200 then
  raise exception 'History must preserve case-insensitive matching, columns, ordering and limit';
 end if;
 if exists(select 1 from public.hanako_fan_profile_history('00000000-0000-0000-0000-000000000000'::uuid,'jazzyc009')) then
  raise exception 'History leaked another owner';
 end if;

 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status,reply_due_at,reply_runtime,next_attempt_at)
 select owner_uuid,'_health_lookup_'||status,'_health_lookup_post','_health_lookup_user','test',now(),false,status,now()-interval '10 minutes',
  jsonb_build_object('started_at',now()-interval '10 minutes'),null::timestamptz
 from unnest(array['pending','publishing','failed','uncertain','generating','draft','published','history','skipped']) status;
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status,reply_due_at,reply_runtime,next_attempt_at)
 values(owner_uuid,'_health_lookup_retry','_health_lookup_post','_health_lookup_user','test',now(),false,'failed',now()-interval '10 minutes','{}'::jsonb,now()+interval '5 minutes'),
       (owner_uuid,'_health_lookup_fresh','_health_lookup_post','_health_lookup_user','test',now(),false,'draft',now(),jsonb_build_object('started_at',now()),null);
 health:=public.hanako_reply_health(owner_uuid,array['_health_lookup_post']);
 if (health->>'overdue')::int<>1 or (health->>'preparing')::int<>1 or (health->>'attention')::int<>4
  or jsonb_array_length(health->'attention_replies')<>4 or jsonb_array_length(health->'overdue_replies')<>1 then
  raise exception 'Health counts changed: %',health;
 end if;
end $test$;
rollback;
