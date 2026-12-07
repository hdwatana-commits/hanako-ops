create index if not exists hanako_reply_fan_lookup_idx on public.hanako_reply_comments(user_id,lower(username),comment_id) where not is_owner;
create index if not exists hanako_reply_promotion_time_idx on public.hanako_reply_comments(user_id,lower(username),reply_published_at) where not is_owner and status='published';
create index if not exists hanako_reply_owner_time_idx on public.hanako_reply_comments(user_id,commented_at,parent_id) where is_owner;
CREATE OR REPLACE FUNCTION public.hanako_instagram_available(owner_id uuid, fan_username text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
 select not exists(select 1 from hanako_instagram_daily_usage where user_id=owner_id and username=lower(fan_username) and day_jst=(now() at time zone 'Asia/Tokyo')::date)
 and not exists(select 1 from hanako_reply_comments c where c.user_id=owner_id and lower(c.username)=lower(fan_username) and not c.is_owner and c.status='published' and c.reply_published_at>=(date_trunc('day',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo') and c.reply_published_at<((date_trunc('day',now() at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo') and c.reply_text~*'(instagram|インスタ|\mIG\M)')
 and not exists(select 1 from hanako_reply_comments r join hanako_reply_comments c on c.user_id=r.user_id and c.comment_id=r.parent_id where r.user_id=owner_id and r.is_owner and not c.is_owner and lower(c.username)=lower(fan_username) and r.commented_at>=(date_trunc('day',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo') and r.commented_at<((date_trunc('day',now() at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo') and r.comment_text~*'(instagram|インスタ|\mIG\M)');
$function$;

CREATE OR REPLACE FUNCTION public.hanako_note_available(owner_id uuid, fan_username text)
 RETURNS boolean
 LANGUAGE sql
 STABLE
 SET search_path TO 'public'
AS $function$
 select not exists(select 1 from hanako_note_daily_usage where user_id=owner_id and username=lower(fan_username) and day_jst=(now() at time zone 'Asia/Tokyo')::date)
 and not exists(select 1 from hanako_reply_comments c where c.user_id=owner_id and lower(c.username)=lower(fan_username) and not c.is_owner and c.status='published' and c.reply_published_at>=(date_trunc('day',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo') and c.reply_published_at<((date_trunc('day',now() at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo') and c.reply_text~*'(note[.]com|\mnote\M|ノート|記事.{0,24}(買|購入))')
 and not exists(select 1 from hanako_reply_comments r join hanako_reply_comments c on c.user_id=r.user_id and c.comment_id=r.parent_id where r.user_id=owner_id and r.is_owner and not c.is_owner and lower(c.username)=lower(fan_username) and r.commented_at>=(date_trunc('day',now() at time zone 'Asia/Tokyo') at time zone 'Asia/Tokyo') and r.commented_at<((date_trunc('day',now() at time zone 'Asia/Tokyo')+interval '1 day') at time zone 'Asia/Tokyo') and r.comment_text~*'(note[.]com|\mnote\M|ノート|記事.{0,24}(買|購入))');
$function$;

