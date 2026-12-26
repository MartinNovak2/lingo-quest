# V2 progress-event migration review

**Status: prepared only — not applied to the hosted Supabase project.**

File: `supabase/migrations/20261226000000_create_progress_events.sql`

## What it creates

- One `public.progress_events` table.
- UUID event IDs for retry-safe idempotency.
- User ownership via `auth.users(id)`.
- Event categories for a one-time legacy snapshot, XP, gem earnings/spending, lesson completion, achievements, activity dates, speed-round bests, and preferences.
- RLS policies allowing signed-in users to read and insert only their own rows.
- No client UPDATE or DELETE permission on the event ledger.
- Indexes for user/date and user/event-type reads.

## Important design notes

- The migration does not create profiles or alter existing tables.
- It does not configure Auth providers, OAuth credentials, redirect URLs, or app secrets.
- It does not change the existing local `lq` state.
- The client must generate each event UUID once and reuse it for retries.
- Guest migration must use a stable one-time snapshot ID and must not clear local progress until server acknowledgement and local persistence both succeed.
- A legacy snapshot records the guest's current totals as a baseline; only events created after that baseline are added to it. Do not upload the same aggregate totals as fresh XP/gem earning events.
- Lesson completions and achievements must be deduplicated by their natural identifiers during merge.
- Streaks are derived from the union of activity dates; best speed-round score is the maximum; preferences use a deterministic timestamp/order rule.
- The schema protects users from reading or writing other users' rows. It does not prevent a modified client from inventing rewards for its own account. If tamper-resistant scoring is required, reward creation must move behind trusted server-side validation.

## Review required before applying

1. Confirm this event model and the guest snapshot/merge rules.
2. Run the migration against a disposable/local database and test constraints and RLS.
3. Review the existing Supabase security advisor warnings separately; this migration does not modify the existing `public.rls_auto_enable()` function.
4. Only after explicit approval, apply this migration to the hosted project.
