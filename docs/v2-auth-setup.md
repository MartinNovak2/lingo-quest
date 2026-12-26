# Lingo Quest V2 account setup

## Current implementation status

- Guest play remains the default; the existing `lq` localStorage record remains the local progress store.
- Email/password and Google sign-in UI and Supabase Auth client are implemented.
- The public Supabase project URL and publishable key are configured in `web/supabase-config.js`. This is a browser-visible key; never place a service-role/secret key in frontend code.
- Supabase Auth is initialized only when the Account screen is opened, so guest startup does not need to download the SDK.
- Signing out uses local scope and does not clear local game progress.
- **Cloud progress sync and guest-to-account transfer are not implemented or enabled yet.** Signing in does not currently back up or merge progress.

## Hosted database status

The progress-events migration `20261226000000_create_progress_events.sql` was applied to the hosted Supabase project on 2026-12-26. The migration is recorded in Supabase as `20261226104843_create_progress_events`. The table has row-level security enabled, with authenticated users restricted to reading and inserting their own events. The client has no update/delete permission on the append-only event table.

The migration is deployed, but the application does not yet write or read progress events. Database readiness alone does not mean sync is live.

## Owner setup still required

1. Enable Email sign-in in Supabase Auth.
2. Configure Google as an Auth provider in Supabase Auth, including Google OAuth credentials.
3. Add the deployed app URL to Supabase Auth's allowed redirect URLs.
4. Test email confirmation and Google OAuth on the deployed site and on a real Android/iOS device.

Do not paste any secret or service-role key into ChatGPT or frontend files. Google OAuth credentials belong in the Supabase provider settings.

## Next implementation stages

1. Define and test an idempotent event model for legacy guest progress and all future rewards/spending.
2. Add a one-time guest-to-account transfer that retains local data until the server confirms the upload and local sync marker is saved.
3. Add safe event upload/download and deterministic merge for lessons, achievements, XP, gems, activity dates, speed-round best, and preferences.
4. Add retry/offline handling, duplicate-event tests, account-switch/sign-out safeguards, and multi-device conflict tests.
5. Enable the UI only after these tests pass.

Important: do not repeatedly upload aggregate XP or gem balances as new reward events. That would duplicate totals on retries or multiple devices. Guest snapshot lineage and merge semantics must be tested before sync is enabled.

## Current release boundary

Authentication can be used once the owner-side Auth providers and redirects are configured. Progress remains local-only until the sync implementation passes its tests. No additional hosted schema or Auth settings changes are included in this code branch.
