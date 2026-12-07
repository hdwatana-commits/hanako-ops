begin;
do $$
declare owner_uuid uuid; fan text:='_promotion_perf_test_';
begin
 select user_id into strict owner_uuid from public.hanako_reply_settings;
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,username,comment_text,commented_at,is_owner,status,reply_text,reply_published_at)
 values(owner_uuid,'_promo_perf_parent','_promo_perf_post',fan,'test',now(),false,'published','https://note.com/hanako47258/n/test Instagram',now()-interval '1 day');
 if not public.hanako_note_available(owner_uuid,upper(fan)) or not public.hanako_instagram_available(owner_uuid,upper(fan)) then raise exception 'Yesterday must not block today';end if;
 update public.hanako_reply_comments set reply_published_at=now() where user_id=owner_uuid and comment_id='_promo_perf_parent';
 if public.hanako_note_available(owner_uuid,upper(fan)) or public.hanako_instagram_available(owner_uuid,upper(fan)) then raise exception 'Today must block another promotion';end if;
 update public.hanako_reply_comments set reply_published_at=now()-interval '1 day' where user_id=owner_uuid and comment_id='_promo_perf_parent';
 insert into public.hanako_reply_comments(user_id,comment_id,post_id,parent_id,username,comment_text,commented_at,is_owner,status)
 values(owner_uuid,'_promo_perf_owner','_promo_perf_post','_promo_perf_parent','_promo_perf_owner','https://note.com/hanako47258/n/test Instagram',now(),true,'history');
 if public.hanako_note_available(owner_uuid,fan) or public.hanako_instagram_available(owner_uuid,fan) then raise exception 'Manual promotion today must block another promotion';end if;
end $$;
rollback;
