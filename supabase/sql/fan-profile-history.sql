-- Applied with Supabase apply_migration: fan_profile_history_and_health_lookup.
-- Preserve case-insensitive exact matching without scanning every fan's rows.
-- The existing hanako_reply_fan_lookup_idx indexes (user_id, lower(username)).
create or replace function public.hanako_fan_profile_history(owner_id uuid, fan_username text)
returns table (
 comment_id text,
 comment_text text,
 commented_at timestamptz,
 is_owner boolean,
 parent_id text,
 post_id text,
 post_text text,
 username text
)
language plpgsql
stable
security invoker
set search_path to ''
as $function$
begin
 if auth.role() is distinct from 'service_role' then
  raise exception 'service role required' using errcode='42501';
 end if;
 return query
  select c.comment_id,c.comment_text,c.commented_at,c.is_owner,
   c.parent_id,c.post_id,c.post_text,c.username
  from public.hanako_reply_comments c
  where c.user_id=owner_id and not c.is_owner
   and lower(c.username)=lower(fan_username)
  order by c.commented_at desc
  limit 200;
end;
$function$;

revoke all on function public.hanako_fan_profile_history(uuid,text) from public,anon,authenticated;
grant execute on function public.hanako_fan_profile_history(uuid,text) to service_role;

-- Independent health-query fix: every reported category uses one of these six
-- statuses. Exclude published/history/skipped before materializing the CTE so
-- the existing hanako_reply_queue (user_id,status,commented_at) can be used.
-- No additional index is needed for this plan.
create or replace function public.hanako_reply_health(owner_id uuid, post_ids text[])
returns jsonb
language sql
stable
set search_path to 'public'
as $function$
 with scoped as (
  select * from public.hanako_reply_comments c
  where c.user_id=owner_id and not c.is_owner and c.post_id=any(post_ids)
   and c.status in ('pending','publishing','failed','uncertain','generating','draft')
 ), attention as (
  select * from scoped where (status='failed' and next_attempt_at is null) or status='uncertain'
   or (status in ('generating','draft') and coalesce((reply_runtime->>'started_at')::timestamptz,created_at)<now()-interval '5 minutes')
 ), overdue as (
  select * from scoped where status='pending' and reply_due_at<=now()
 ) select jsonb_build_object(
  'overdue',(select count(*) from overdue),
  'preparing',(select count(*) from scoped where status='publishing'),
  'attention',(select count(*) from attention),
  'oldest_due',(select min(reply_due_at) from overdue),
  'attention_replies',coalesce((select jsonb_agg(t) from(select * from attention order by commented_at limit 50)t),'[]'::jsonb),
  'overdue_replies',coalesce((select jsonb_agg(t) from(select * from overdue order by reply_due_at limit 50)t),'[]'::jsonb)
 );
$function$;
