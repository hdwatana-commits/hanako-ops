-- Only the owner-authenticated Edge Function uses this ledger.
create table public.hanako_reply_ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  platform text not null check (platform in ('threads','instagram')),
  provider text not null check (provider in ('gemini','openai')),
  model text not null,
  target_id text not null,
  attempt smallint not null check (attempt between 0 and 2),
  measured boolean not null,
  input_tokens integer not null check (input_tokens>=0),
  output_tokens integer not null check (output_tokens>=0),
  cached_tokens integer not null check (cached_tokens>=0),
  total_tokens integer not null check (total_tokens>=0),
  profile_chars_saved integer not null default 0 check (profile_chars_saved>=0),
  history_chars_saved integer not null default 0 check (history_chars_saved>=0)
);
create index hanako_reply_ai_usage_by_time on public.hanako_reply_ai_usage(user_id,recorded_at);
alter table public.hanako_reply_ai_usage enable row level security;
revoke all on public.hanako_reply_ai_usage from public,anon,authenticated;
grant select,insert on public.hanako_reply_ai_usage to service_role;

create function public.hanako_reply_usage_summary(owner_id uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
with bounds as (
  select day_start as today, date_trunc('month',day_start) as month
  from (select date_trunc('day',now() at time zone 'Asia/Tokyo') day_start) d
), stats as (
  select p.period,coalesce(u.provider,'all') provider,coalesce(u.platform,'all') platform,
    count(*) calls,count(*) filter(where u.measured) measured,
    count(distinct (u.platform,u.target_id)) replies,
    count(distinct (u.platform,u.target_id)) filter(where u.measured) measured_replies,
    sum(u.input_tokens) input_tokens,sum(u.output_tokens) output_tokens,
    sum(u.cached_tokens) cached_tokens,sum(u.total_tokens) total_tokens,
    count(*) filter(where u.attempt>0) retry_calls,
    sum(case when u.attempt>0 then u.total_tokens else 0 end) retry_tokens,
    sum(u.profile_chars_saved) profile_chars_saved,sum(u.history_chars_saved) history_chars_saved
  from public.hanako_reply_ai_usage u cross join bounds b
  cross join lateral (values ('today',b.today),('month',b.month)) p(period,since)
  where u.user_id=owner_id and u.recorded_at >= (p.since at time zone 'Asia/Tokyo') and u.recorded_at<=now()
  group by p.period,grouping sets ((u.provider,u.platform),())
)
select jsonb_build_object(
  'start_at',(select min(recorded_at) from public.hanako_reply_ai_usage where user_id=owner_id),
  'as_of',now(),
  'rows',coalesce((select jsonb_agg(s order by s.period,s.platform,s.provider) from stats s),'[]'::jsonb))
$$;
revoke all on function public.hanako_reply_usage_summary(uuid) from public,anon,authenticated;
grant execute on function public.hanako_reply_usage_summary(uuid) to service_role;
