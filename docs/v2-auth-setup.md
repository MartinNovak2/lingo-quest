# Lingo Quest V2 account setup

## Current implementation status

- Guest play remains the default; the existing `lq` localStorage record remains the local progress store.
- Email/password and Google sign-in UI and Supabase Auth client are implemented.
- The public Supabase project URL and publishable key are configured in `web/supabase-config.js`. This is a browser-visible key; never place a service-role/secret key in frontend code.
- Supabase Auth is initialized only when the Account screen is opened, so guest startup does not need to download the SDK.
- Signing out uses local scope and does not clear local game progress.
- A first version of local-first event sync is now implemented on the review branch. It creates a one-time per-device guest snapshot, uploads idempotent progress events, and merges new remote events while retaining the local save. It is not yet verified by CI or real multi-device testing.

## Hosted database status

The progress-events migration `20261226000000_create_progress_events.sql` was applied to the hosted Supabase project on 2026-12-26. The migration is recorded in Supabase as `20261226104843_create_progress_events`. The table has row-level security enabled, with authenticated users restricted to reading and inserting their own events. The client has no update/delete permission on the append-only event table.

The review branch now contains client event transport and sync logic. Do not treat cloud sync as production-ready until CI, authenticated integration, retry, and multi-device conflict tests pass.

## Owner setup still required

1. Enable Email sign-in in Supabase Auth.
2. Configure Google as an Auth provider in Supabase Auth, including Google OAuth credentials.
3. Add the deployed app URL to Supabase Auth's allowed redirect URLs.
4. Test email confirmation and Google OAuth on the deployed site and on a real Android/iOS device.

Do not paste any secret or service-role key into ChatGPT or frontend files. Google OAuth credentials belong in the Supabase provider settings.

## Next implementation stages

1. Run CI and repair any regression.
2. Verify email and Google sign-in with owner-configured providers.
3. Test guest snapshot transfer, duplicate retries, simultaneous devices, offline queues, sign-out, and account switching against real authenticated accounts.
4. Improve merge coverage for streak freezes and daily XP, then enable production sync only after the integration tests pass.

Important: do not repeatedly upload aggregate XP or gem balances as new reward events. That would duplicate totals on retries or multiple devices. Guest snapshot lineage and merge semantics must be tested before sync is enabled.

## Current release boundary

Authentication can be used once the owner-side Auth providers and redirects are configured. Sync code is present on the review branch but remains a beta feature until the complete integration and device test matrix passes. No additional hosted schema or Auth settings changes are included in this code branch.
