-- One-time, idempotent guest-progress import into an existing account.
-- The import marker and ledger event are committed in one transaction.
create table if not exists public.guest_progress_imports (
  user_id uuid not null references auth.users(id) on delete cascade,
  import_id uuid not null,
  imported_at timestamptz not null default now(),
  primary key (user_id, import_id)
);
alter table public.guest_progress_imports enable row level security;
revoke all on table public.guest_progress_imports from anon, authenticated;
grant insert on table public.guest_progress_imports to authenticated;
create policy "Users can create their own guest import markers"
  on public.guest_progress_imports for insert to authenticated
  with check ((select auth.uid()) = user_id);

alter table public.progress_events
  drop constraint if exists progress_events_type_check;
alter table public.progress_events
  add constraint progress_events_type_check check (
    event_type in (
      'legacy_snapshot','xp_earned','daily_xp_earned','gems_earned','gems_spent',
      'freeze_earned','freeze_spent','lesson_completed','achievement_unlocked',
      'activity','speed_round_best','preference_updated','call_completed',
      'word_missed','guest_import'
    )
  );

alter table public.progress_events
  drop constraint if exists progress_events_payload_shape;
alter table public.progress_events
  add constraint progress_events_payload_shape check (
    case event_type
      when 'guest_import' then
        case when jsonb_typeof(payload->'xp_total') = 'number'
          then (payload->>'xp_total')::numeric >= 0
            and (payload->>'xp_total')::numeric = trunc((payload->>'xp_total')::numeric)
          else false end
        and case when jsonb_typeof(payload->'gems_balance') = 'number'
          then (payload->>'gems_balance')::numeric >= 0
            and (payload->>'gems_balance')::numeric = trunc((payload->>'gems_balance')::numeric)
          else false end
        and jsonb_typeof(payload->'completed_lessons') = 'array'
        and jsonb_typeof(payload->'activity_dates') = 'array'
      else (
        case event_type
          when 'legacy_snapshot' then
            case when jsonb_typeof(payload->'xp_total') = 'number' then (payload->>'xp_total')::numeric >= 0 else false end
            and case when jsonb_typeof(payload->'gems_balance') = 'number' then (payload->>'gems_balance')::numeric >= 0 else false end
            and jsonb_typeof(payload->'completed_lessons') = 'array'
            and jsonb_typeof(payload->'activity_dates') = 'array'
          when 'xp_earned' then case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end
          when 'daily_xp_earned' then case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end and local_date is not null
          when 'gems_earned' then case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end
          when 'gems_spent' then case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end
          when 'freeze_earned' then case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end
          when 'freeze_spent' then case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end
          when 'lesson_completed' then jsonb_typeof(payload->'language') = 'string' and jsonb_typeof(payload->'lesson_id') = 'string'
          when 'achievement_unlocked' then jsonb_typeof(payload->'achievement_id') = 'string'
          when 'activity' then local_date is not null
          when 'speed_round_best' then case when jsonb_typeof(payload->'score') = 'number' then (payload->>'score')::numeric >= 0 and (payload->>'score')::numeric = trunc((payload->>'score')::numeric) else false end
          when 'preference_updated' then jsonb_typeof(payload->'key') = 'string' and payload->>'key' in ('language','daily_goal')
          when 'call_completed' then true
          when 'word_missed' then jsonb_typeof(payload->'language') = 'string' and jsonb_typeof(payload->'word_id') = 'string' and case when jsonb_typeof(payload->'amount') = 'number' then (payload->>'amount')::numeric > 0 and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric) else false end
          else false
        end
      )
    end
  );

create or replace function public.import_guest_progress(p_import_id uuid, p_payload jsonb)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_inserted uuid;
begin
  if v_user_id is null then raise exception 'Sign in before importing guest progress'; end if;
  if p_import_id is null or p_payload is null or jsonb_typeof(p_payload) <> 'object'
     or octet_length(p_payload::text) > 100000 then
    raise exception 'Invalid guest progress import';
  end if;
  if (case when jsonb_typeof(p_payload->'xp_total') = 'number'
       then (p_payload->>'xp_total')::numeric >= 0
         and (p_payload->>'xp_total')::numeric = trunc((p_payload->>'xp_total')::numeric)
       else false end) is not true
     or (case when jsonb_typeof(p_payload->'gems_balance') = 'number'
       then (p_payload->>'gems_balance')::numeric >= 0
         and (p_payload->>'gems_balance')::numeric = trunc((p_payload->>'gems_balance')::numeric)
       else false end) is not true
     or jsonb_typeof(p_payload->'completed_lessons') is distinct from 'array'
     or jsonb_array_length(coalesce(p_payload->'completed_lessons','[]'::jsonb)) > 5000
     or jsonb_typeof(p_payload->'activity_dates') is distinct from 'array'
     or jsonb_array_length(coalesce(p_payload->'activity_dates','[]'::jsonb)) > 1000
     or exists (select 1 from jsonb_array_elements(coalesce(p_payload->'completed_lessons','[]'::jsonb)) x where jsonb_typeof(x) <> 'string')
     or exists (select 1 from jsonb_array_elements(coalesce(p_payload->'activity_dates','[]'::jsonb)) x where jsonb_typeof(x) <> 'string') then
    raise exception 'Guest progress data failed validation';
  end if;

  insert into public.guest_progress_imports(user_id, import_id)
  values (v_user_id, p_import_id)
  on conflict (user_id, import_id) do nothing
  returning import_id into v_inserted;

  if v_inserted is null then return false; end if;

  insert into public.progress_events(event_id,user_id,event_type,occurred_at,local_date,payload)
  values (gen_random_uuid(),v_user_id,'guest_import',now(),current_date,p_payload);
  return true;
end;
$$;
revoke all on function public.import_guest_progress(uuid,jsonb) from public, anon;
grant execute on function public.import_guest_progress(uuid,jsonb) to authenticated;
