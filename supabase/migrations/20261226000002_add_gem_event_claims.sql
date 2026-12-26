-- Secure, one-time event reward claims for Lingo Quest.
-- The reward amounts and event windows are validated by Postgres, not trusted from the browser.

create table public.event_claims (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id text not null,
  reward_amount integer not null check (reward_amount in (5, 15, 20)),
  claimed_at timestamptz not null default now(),
  primary key (user_id, event_id),
  constraint event_claims_event_id_check check (
    event_id = 'special-speed-10'
    or event_id ~ '^daily-lesson-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
    or event_id ~ '^weekly-days-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
  )
);

alter table public.event_claims enable row level security;
revoke all on table public.event_claims from anon, authenticated;
grant select, insert on table public.event_claims to authenticated;

create policy "Users can read their own event claims"
  on public.event_claims for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own event claims"
  on public.event_claims for insert to authenticated
  with check ((select auth.uid()) = user_id);

create or replace function public.claim_event_reward(
  p_event_id text,
  p_reward_amount integer
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_claim_date date;
  v_reward integer;
  v_claimed_id text;
  v_activity_days integer;
  v_has_lesson boolean;
  v_has_speed_score boolean;
begin
  if v_user_id is null then
    raise exception 'Sign in to claim cloud event rewards';
  end if;

  if p_event_id = 'special-speed-10' then
    v_reward := 15;
    v_has_speed_score := exists (
      select 1 from public.progress_events e
      where e.user_id = v_user_id
        and e.event_type = 'speed_round_best'
        and (e.payload->>'score')::integer >= 10
    ) or exists (
      select 1 from public.progress_events e
      where e.user_id = v_user_id
        and e.event_type = 'legacy_snapshot'
        and coalesce((e.payload->>'speed_best')::integer, 0) >= 10
    );
    if not coalesce(v_has_speed_score, false) then
      raise exception 'Complete the Speed Round challenge first';
    end if;
  elsif p_event_id like 'daily-lesson-%' then
    v_claim_date := substring(p_event_id from 14)::date;
    if v_claim_date not in (current_date, current_date - 1) then
      raise exception 'This daily event has expired';
    end if;
    v_reward := 5;
    v_has_lesson := exists (
      select 1 from public.progress_events e
      where e.user_id = v_user_id
        and e.event_type = 'lesson_completed'
        and e.local_date = v_claim_date
    ) or exists (
      select 1 from public.progress_events e
      where e.user_id = v_user_id
        and e.event_type = 'legacy_snapshot'
        and e.payload->>'last_activity' = v_claim_date::text
        and jsonb_array_length(coalesce(e.payload->'completed_lessons','[]'::jsonb)) > 0
    );
    if not coalesce(v_has_lesson, false) then
      raise exception 'Complete a lesson before claiming this reward';
    end if;
  elsif p_event_id like 'weekly-days-%' then
    v_claim_date := substring(p_event_id from 13)::date;
    if extract(isodow from v_claim_date) <> 1
       or v_claim_date < date_trunc('week', current_date)::date - 7
       or v_claim_date > date_trunc('week', current_date)::date then
      raise exception 'This weekly event has expired';
    end if;
    select count(distinct d.day) into v_activity_days
    from (
      select e.local_date as day
      from public.progress_events e
      where e.user_id = v_user_id and e.event_type = 'activity'
        and e.local_date between v_claim_date and v_claim_date + 6
      union
      select x.value::date as day
      from public.progress_events e,
        lateral jsonb_array_elements_text(coalesce(e.payload->'activity_dates','[]'::jsonb)) x(value)
      where e.user_id = v_user_id and e.event_type = 'legacy_snapshot'
        and x.value ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
        and x.value::date between v_claim_date and v_claim_date + 6
    ) d;
    if coalesce(v_activity_days, 0) < 3 then
      raise exception 'Practice on 3 different days this week first';
    end if;
    v_reward := 20;
  else
    raise exception 'Unknown event';
  end if;

  if p_reward_amount <> v_reward then
    raise exception 'Invalid event reward';
  end if;

  insert into public.event_claims(user_id, event_id, reward_amount)
  values (v_user_id, p_event_id, v_reward)
  on conflict (user_id, event_id) do nothing
  returning event_id into v_claimed_id;

  if v_claimed_id is null then
    return false;
  end if;

  insert into public.progress_events(
    event_id, user_id, event_type, occurred_at, local_date, payload
  ) values (
    gen_random_uuid(), v_user_id, 'gems_earned', now(), current_date,
    jsonb_build_object('amount', v_reward, 'source', 'event', 'event_id', p_event_id)
  );

  return true;
end;
$$;

revoke all on function public.claim_event_reward(text, integer) from public, anon;
grant execute on function public.claim_event_reward(text, integer) to authenticated;
