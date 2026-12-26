-- Lingo Quest V2: append-only, per-user progress event ledger.
-- This migration is prepared for review only. It has NOT been applied to Supabase.
--
-- Client event IDs must be generated once and reused for every retry.
-- A retry with the same event_id is idempotent because of the primary key.

create table public.progress_events (
  event_id uuid primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null,
  occurred_at timestamptz not null,
  local_date date,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),

  constraint progress_events_type_check check (
    event_type in (
      'legacy_snapshot',
      'xp_earned',
      'gems_earned',
      'gems_spent',
      'lesson_completed',
      'achievement_unlocked',
      'activity',
      'speed_round_best',
      'preference_updated'
    )
  ),
  constraint progress_events_payload_object check (
    jsonb_typeof(payload) = 'object'
  ),
  constraint progress_events_payload_shape check (
    case event_type
      when 'legacy_snapshot' then
        case when jsonb_typeof(payload->'xp_total') = 'number'
          then (payload->>'xp_total')::numeric >= 0 else false end
        and case when jsonb_typeof(payload->'gems_balance') = 'number'
          then (payload->>'gems_balance')::numeric >= 0 else false end
        and jsonb_typeof(payload->'completed_lessons') = 'array'
        and jsonb_typeof(payload->'activity_dates') = 'array'
      when 'xp_earned' then
        case when jsonb_typeof(payload->'amount') = 'number'
          then (payload->>'amount')::numeric > 0
            and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric)
          else false end
      when 'gems_earned' then
        case when jsonb_typeof(payload->'amount') = 'number'
          then (payload->>'amount')::numeric > 0
            and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric)
          else false end
      when 'gems_spent' then
        case when jsonb_typeof(payload->'amount') = 'number'
          then (payload->>'amount')::numeric > 0
            and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric)
          else false end
      when 'lesson_completed' then
        jsonb_typeof(payload->'language') = 'string'
        and jsonb_typeof(payload->'lesson_id') = 'string'
      when 'achievement_unlocked' then
        jsonb_typeof(payload->'achievement_id') = 'string'
      when 'activity' then
        local_date is not null
      when 'speed_round_best' then
        case when jsonb_typeof(payload->'score') = 'number'
          then (payload->>'score')::numeric >= 0
            and (payload->>'score')::numeric = trunc((payload->>'score')::numeric)
          else false end
      when 'preference_updated' then
        jsonb_typeof(payload->'key') = 'string'
        and payload->>'key' in ('language', 'daily_goal')
      else false
    end
  )
);

comment on table public.progress_events is
  'Append-only, idempotent progress events for Lingo Quest V2.';

create index progress_events_user_date_idx
  on public.progress_events (user_id, local_date);

create index progress_events_user_type_idx
  on public.progress_events (user_id, event_type);

alter table public.progress_events enable row level security;

-- Remove default API access, then grant only the minimum required operations.
revoke all on table public.progress_events from anon, authenticated;
grant select, insert on table public.progress_events to authenticated;

create policy "Users can read their own progress events"
  on public.progress_events
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can insert their own progress events"
  on public.progress_events
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

-- Deliberately no UPDATE or DELETE grants or policies:
-- progress is corrected by appending compensating/new events, not rewriting history.
