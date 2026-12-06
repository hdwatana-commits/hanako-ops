-- Generation needs one person's counts, not the account-wide ranking.
create or replace function public.hanako_reply_fan_stats(owner_id uuid,fan_username text)
returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('comments',count(*),
  'active_days',count(distinct (c.commented_at at time zone 'Asia/Tokyo')::date),
  'replies',count(*) filter(where c.status='published' or exists(
   select 1 from public.hanako_reply_comments owned
   where owned.user_id=owner_id and owned.is_owner and owned.parent_id=c.comment_id)))
 from public.hanako_reply_comments c
 where c.user_id=owner_id and c.username=fan_username and not c.is_owner
  and auth.role()='service_role'
$$;
revoke all on function public.hanako_reply_fan_stats(uuid,text) from public,anon,authenticated;
grant execute on function public.hanako_reply_fan_stats(uuid,text) to service_role;
