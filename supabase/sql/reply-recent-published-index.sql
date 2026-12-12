-- Match the recent-reply query's explicit DESC NULLS LAST order. The older
-- indexes require sorting every published reply before applying LIMIT 12.
-- Do not repeat reply_text IS NOT NULL in the partial predicate: reply_text is
-- already NOT NULL, and PostgreSQL 17 can remove that query condition before
-- matching the partial index (BUG #19007).
drop index if exists public.hanako_reply_recent_published_idx;
create index hanako_reply_recent_published_idx
 on public.hanako_reply_comments (user_id, reply_published_at desc nulls last)
 where not is_owner and status='published';
