-- OPS private daily observation writer. No existing rows are changed by migration.
-- Called only from a trusted SQL backend, never the authenticated browser or public REST.
begin;
create schema if not exists hanako_status_private;
revoke all on schema hanako_status_private from public,anon,authenticated,service_role;

create or replace function hanako_status_private.merge_status_observations(
  p_user uuid,p_date date,p_room jsonb default '[]'::jsonb,p_sns jsonb default '[]'::jsonb
) returns void
language plpgsql security invoker
set search_path=''
as $$
declare
  doc jsonb; obs jsonb; kind text; arr jsonb; item jsonb; key_value text;
  f text; n numeric; stamp text; instant timestamptz; vals jsonb;
  old_item jsonb; valid_account boolean; count_values integer; allowed_fields text[];
begin
  if p_user is null or p_date is null or p_date>(now() at time zone 'Asia/Tokyo')::date
     or not exists(select 1 from public.hanako_app_data where user_id=p_user) then
    raise exception 'invalid OPS owner/date';
  end if;
  if jsonb_typeof(p_room) is distinct from 'array' or jsonb_typeof(p_sns) is distinct from 'array' then
    raise exception 'observation arrays required';
  end if;
  if jsonb_array_length(p_room)>64 or jsonb_array_length(p_sns)>128 then
    raise exception 'observation batch too large';
  end if;
  if jsonb_array_length(p_room)+jsonb_array_length(p_sns)=0 then return; end if;

  insert into public.hanako_company_daily_reports(user_id,report_date,payload)
  values(p_user,p_date,jsonb_build_object('date',p_date,'roles','[]'::jsonb,'posts','[]'::jsonb,'tasks','[]'::jsonb,'kpis','[]'::jsonb))
  on conflict do nothing;
  select payload into strict doc from public.hanako_company_daily_reports
    where user_id=p_user and report_date=p_date for update;
  obs:=coalesce(doc->'statusObservations',jsonb_build_object('version',1,'room','[]'::jsonb,'sns','[]'::jsonb));
  if jsonb_typeof(obs) is distinct from 'object' or obs->'version' is distinct from '1'::jsonb then
    raise exception 'unsupported observation version';
  end if;

  foreach kind in array array['room','sns'] loop
    arr:=coalesce(obs->kind,'[]'::jsonb);
    if jsonb_typeof(arr) is distinct from 'array' then raise exception 'invalid stored observation array'; end if;
    for item in select value from jsonb_array_elements(case when kind='room' then p_room else p_sns end) loop
      if jsonb_typeof(item) is distinct from 'object' then raise exception 'observation item must be object'; end if;

      if kind='room' then
        allowed_fields:=array['owner','source','sourceUrl','metricsAt','salesAt','month','monthly','monthlyReward','lifetime','totalReward','products','followers'];
        if item->>'source' is distinct from 'room-dashboard'
           or coalesce(item->>'owner','') not in ('hanakog','room_b8533a38ad','room_c14547e243','hanakog4') then
          raise exception 'invalid ROOM owner/source';
        end if;
        if item->>'month' is distinct from to_char(p_date,'YYYY-MM') then raise exception 'invalid ROOM month'; end if;
        foreach f in array array['metricsAt','salesAt'] loop
          stamp:=item->>f;
          if stamp is not null then
            if stamp !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$' then raise exception 'invalid ROOM timestamp'; end if;
            instant:=stamp::timestamptz;
            if (instant at time zone 'Asia/Tokyo')::date<>p_date or instant>now() then raise exception 'ROOM observation date mismatch'; end if;
            item:=jsonb_set(item,array[f],to_jsonb(to_char(instant at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"')));
          end if;
        end loop;
        if ((item->>'products' is not null or item->>'followers' is not null) and item->>'metricsAt' is null)
           or ((item->>'monthly' is not null or item->>'monthlyReward' is not null or item->>'lifetime' is not null or item->>'totalReward' is not null) and item->>'salesAt' is null) then
          raise exception 'missing ROOM measurement time';
        end if;
        if item->>'metricsAt' is null and item->>'salesAt' is null then raise exception 'missing ROOM timestamp'; end if;
        vals:=jsonb_build_object('products',item->'products','followers',item->'followers','monthly',item->'monthly','monthlyReward',item->'monthlyReward','lifetime',item->'lifetime','totalReward',item->'totalReward');
        key_value:=jsonb_build_array(item->>'owner',(item->>'metricsAt')::timestamptz,(item->>'salesAt')::timestamptz)::text;
        if item->>'sourceUrl' is not null and item->>'sourceUrl' !~ '^https://(room\.rakuten\.co\.jp|affiliate\.rakuten\.co\.jp)(/|$)' then raise exception 'invalid ROOM source URL'; end if;
      else
        allowed_fields:=array['brand','platform','account','source','sourceUrl','observedAt','followers','totalPosts'];
        valid_account:=(item->>'brand',item->>'platform',item->>'account') in (
          ('fashion','X','shibuya_green'),('fashion','Instagram','hanakog22th'),
          ('kitchen','X','hana_kitchen'),('kitchen','Instagram','hana_sukkiri_kitchen'),('kitchen','Threads','hana_sukkiri_kitchen'),
          ('child','X','ruri_kosoda'),('child','Instagram','ruri_ikuji_room'),('child','Threads','ruri_ikuji_room'),
          ('beauty','X','hana_cosmeme'),('beauty','Instagram','hanakog4'),('beauty','Threads','hanakog4'),
          ('curry','X','hanakog22th'));
        if valid_account is not true or coalesce(item->>'source','') not in ('platform-profile','platform-api','official-insights') then raise exception 'invalid SNS account/source'; end if;
        stamp:=item->>'observedAt';
        if stamp is null or stamp !~ '^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$' then raise exception 'invalid SNS timestamp'; end if;
        instant:=stamp::timestamptz;
        if (instant at time zone 'Asia/Tokyo')::date<>p_date or instant>now() then raise exception 'SNS observation date mismatch'; end if;
        item:=jsonb_set(item,'{observedAt}',to_jsonb(to_char(instant at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"')));
        vals:=jsonb_build_object('followers',item->'followers','totalPosts',item->'totalPosts');
        key_value:=jsonb_build_array(item->>'platform',item->>'account',(item->>'observedAt')::timestamptz,item->>'source')::text;
        if item->>'sourceUrl' is not null and (
           (item->>'platform'='X' and item->>'sourceUrl' !~ '^https://(www\.)?(x\.com|twitter\.com|api\.x\.com)(/|$)') or
           (item->>'platform'='Threads' and item->>'sourceUrl' !~ '^https://(www\.)?(threads\.net|threads\.com|graph\.threads\.net)(/|$)') or
           (item->>'platform'='Instagram' and item->>'sourceUrl' !~ '^https://(www\.)?(instagram\.com|graph\.instagram\.com|business\.facebook\.com)(/|$)')
        ) then raise exception 'invalid SNS source URL'; end if;
      end if;

      if exists(select 1 from jsonb_object_keys(item) as keys(key) where not (key=any(allowed_fields))) then raise exception 'unknown observation field'; end if;
      count_values:=0;
      for f in select key from jsonb_each(vals) where value<>'null'::jsonb loop
        if jsonb_typeof(vals->f) is distinct from 'number' then raise exception 'exact numeric count required'; end if;
        n:=(vals->>f)::numeric;
        if n<0 or n<>trunc(n) or n>9007199254740991 then raise exception 'invalid exact count'; end if;
        count_values:=count_values+1;
      end loop;
      if count_values=0 then raise exception 'no measured value'; end if;

      -- Normalize timestamp-equivalent keys and preserve all nonnull measurements.
      -- A retry may add another measured field without erasing prior known values.
      select e.value into old_item from jsonb_array_elements(arr) e where
        (case when kind='room' then jsonb_build_array(e.value->>'owner',(e.value->>'metricsAt')::timestamptz,(e.value->>'salesAt')::timestamptz)::text
         else jsonb_build_array(e.value->>'platform',e.value->>'account',(e.value->>'observedAt')::timestamptz,e.value->>'source')::text end)=key_value limit 1;
      select coalesce(jsonb_agg(e.value),'[]'::jsonb) into arr from jsonb_array_elements(arr) e where
        (case when kind='room' then jsonb_build_array(e.value->>'owner',(e.value->>'metricsAt')::timestamptz,(e.value->>'salesAt')::timestamptz)::text
         else jsonb_build_array(e.value->>'platform',e.value->>'account',(e.value->>'observedAt')::timestamptz,e.value->>'source')::text end) is distinct from key_value;
      arr:=arr||jsonb_build_array(coalesce(old_item,'{}'::jsonb)||jsonb_strip_nulls(item));
    end loop;
    obs:=jsonb_set(obs,array[kind],arr,true);
  end loop;
  update public.hanako_company_daily_reports
    set payload=jsonb_set(doc,'{statusObservations}',obs,true)||jsonb_build_object('updatedAt',now()),updated_at=now()
    where user_id=p_user and report_date=p_date;
end;
$$;
revoke all on function hanako_status_private.merge_status_observations(uuid,date,jsonb,jsonb) from public,anon,authenticated,service_role;
commit;
