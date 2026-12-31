-- Read-only client surface. Actual reports are written by the trusted operational backend.
-- No owner UUID, live data, credential or secret is embedded in this migration.
begin;
create table if not exists public.hanako_company_daily_reports (
  user_id uuid not null references auth.users(id) on delete cascade,
  report_date date not null,
  payload jsonb not null check (jsonb_typeof(payload) = 'object' and payload ? 'date' and payload->>'date' = report_date::text),
  updated_at timestamptz not null default now(),
  primary key (user_id, report_date)
);
alter table public.hanako_company_daily_reports enable row level security;
revoke all on table public.hanako_company_daily_reports from public, anon, authenticated;
grant select on table public.hanako_company_daily_reports to authenticated;
grant select, insert, update, delete on table public.hanako_company_daily_reports to service_role;
drop policy if exists company_daily_reports_owner_read on public.hanako_company_daily_reports;
create policy company_daily_reports_owner_read on public.hanako_company_daily_reports
  for select to authenticated using ((select auth.uid()) = user_id);
commit;
