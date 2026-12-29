-- Guest progress backups for Lingo Quest.
-- The client keeps a random 256-bit recovery secret and sends only its SHA-256
-- digest to these RPCs. The digest acts as a bearer credential; never log it.
-- Direct table access is denied. These narrowly scoped RPCs are intentionally
-- callable by anon so a guest can back up without creating an account.

create table if not exists public.guest_progress_backups (
  backup_key_hash text primary key
    check (backup_key_hash ~ '^[0-9a-f]{64}$'),
  revision bigint not null default 1 check (revision > 0),
  payload jsonb not null
    check (jsonb_typeof(payload) = 'object' and octet_length(payload::text) <= 100000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.guest_progress_backups enable row level security;
revoke all on table public.guest_progress_backups from public, anon, authenticated;

create or replace function public.save_guest_progress_backup(
  p_backup_key_hash text,
  p_payload jsonb,
  p_expected_revision bigint default 0
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_revision bigint;
  v_updated_at timestamptz;
begin
  if p_backup_key_hash is null or p_backup_key_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid backup key';
  end if;
  if p_payload is null or jsonb_typeof(p_payload) <> 'object'
     or octet_length(p_payload::text) > 100000 then
    raise exception 'Invalid backup payload';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'Invalid expected revision';
  end if;

  if p_expected_revision = 0 then
    insert into public.guest_progress_backups(backup_key_hash, revision, payload)
    values (p_backup_key_hash, 1, p_payload)
    on conflict (backup_key_hash) do nothing
    returning revision into v_revision;
  else
    update public.guest_progress_backups
       set payload = p_payload,
           revision = revision + 1,
           updated_at = now()
     where backup_key_hash = p_backup_key_hash
       and revision = p_expected_revision
    returning revision into v_revision;
  end if;

  if v_revision is not null then
    return jsonb_build_object('status', 'saved', 'revision', v_revision);
  end if;

  select revision, updated_at
    into v_revision, v_updated_at
    from public.guest_progress_backups
   where backup_key_hash = p_backup_key_hash;

  if v_revision is null then
    return jsonb_build_object('status', 'not_found');
  end if;

  return jsonb_build_object('status', 'conflict', 'revision', v_revision, 'updated_at', v_updated_at);
end;
$function$;

create or replace function public.restore_guest_progress_backup(p_backup_key_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_row public.guest_progress_backups%rowtype;
begin
  if p_backup_key_hash is null or p_backup_key_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid backup key';
  end if;

  select * into v_row
    from public.guest_progress_backups
   where backup_key_hash = p_backup_key_hash;

  if not found then
    return jsonb_build_object('status', 'not_found');
  end if;

  return jsonb_build_object(
    'status', 'found',
    'revision', v_row.revision,
    'payload', v_row.payload,
    'updated_at', v_row.updated_at
  );
end;
$function$;

revoke all on function public.save_guest_progress_backup(text, jsonb, bigint) from public;
revoke all on function public.restore_guest_progress_backup(text) from public;
revoke all on function public.save_guest_progress_backup(text, jsonb, bigint) from authenticated;
revoke all on function public.restore_guest_progress_backup(text) from authenticated;
grant execute on function public.save_guest_progress_backup(text, jsonb, bigint) to anon;
grant execute on function public.restore_guest_progress_backup(text) to anon;
