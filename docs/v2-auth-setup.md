# Lingo Quest V2 account setup

## Current state

- Guest play remains the default. Existing progress continues to use the current `lq` localStorage record.
- Email/password and Google sign-in screens are prepared on `feature/lingo-quest-v2`.
- Supabase Auth uses the browser publishable key only. Never put a service-role key or secret key in frontend code.
- Signing out uses local scope and does not clear local game progress.
- Cloud progress sync and guest-to-account transfer remain deliberately disabled until the progress-events migration is reviewed, deployed, and tested.

## Owner setup still required

1. In the Supabase project, copy the **publishable** client key (not a secret/service-role key).
2. Add it as the value of `publishableKey` in `web/supabase-config.js`. This is a public browser key; do not paste it into ChatGPT.
3. In Supabase Auth, enable Email sign-in.
4. To use Google sign-in, configure the Google provider in Supabase Auth and add the deployed app URL to the allowed redirect URLs.
5. Redeploy the V2 branch after configuration.

No hosted Supabase settings or database schema have been changed by this code work.

## Before enabling progress sync

- Review and separately approve `supabase/migrations/20261226000000_create_progress_events.sql`.
- Apply it only after explicit approval.
- Implement and test idempotent event upload, initial guest snapshot transfer, server acknowledgement, and conflict-safe merge.
- Keep local progress until the server confirms the snapshot and the local sync marker is persisted.

## Verification status

This commit is code preparation only. The repository test suite and a live sign-in flow have not been run from this environment. Google OAuth also requires the owner-side provider configuration described above.
