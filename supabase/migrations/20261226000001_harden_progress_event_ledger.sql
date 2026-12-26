-- Harden the append-only progress ledger.
-- One account may have only one legacy baseline. Other devices must pull
-- the account ledger instead of uploading a second absolute snapshot.
create unique index if not exists progress_events_one_legacy_snapshot_per_user
  on public.progress_events (user_id)
  where event_type = 'legacy_snapshot';

alter table public.progress_events
  drop constraint if exists progress_events_type_check;

alter table public.progress_events
  add constraint progress_events_type_check check (
    event_type in (
      'legacy_snapshot',
      'xp_earned',
      'daily_xp_earned',
      'gems_earned',
      'gems_spent',
      'freeze_earned',
      'freeze_spent',
      'lesson_completed',
      'achievement_unlocked',
      'activity',
      'speed_round_best',
      'preference_updated',
      'call_completed',
      'word_missed'
    )
  );

alter table public.progress_events
  drop constraint if exists progress_events_payload_shape;

alter table public.progress_events
  add constraint progress_events_payload_shape check (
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
      when 'daily_xp_earned' then
        case when jsonb_typeof(payload->'amount') = 'number'
          then (payload->>'amount')::numeric > 0
            and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric)
          else false end
        and local_date is not null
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
      when 'freeze_earned' then
        case when jsonb_typeof(payload->'amount') = 'number'
          then (payload->>'amount')::numeric > 0
            and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric)
          else false end
      when 'freeze_spent' then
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
      when 'call_completed' then true
      when 'word_missed' then
        jsonb_typeof(payload->'language') = 'string'
        and jsonb_typeof(payload->'word_id') = 'string'
        and case when jsonb_typeof(payload->'amount') = 'number'
          then (payload->>'amount')::numeric > 0
            and (payload->>'amount')::numeric = trunc((payload->>'amount')::numeric)
          else false end
      else false
    end
  );
