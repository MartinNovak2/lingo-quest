# Lingo Quest V2: account and progress architecture

## Product behavior

- First launch never requires an account.
- The welcome screen offers **Continue as Guest** and **Create account / Log in**.
- Guest mode retains the existing local-first experience and continues saving the existing `lq` state in localStorage.
- Guests can open Profile / Settings and choose to create an account or log in later.
- Authentication must never block lessons or offline play.
- Signing in later must preserve the guest's progress and merge it with cloud progress rather than replacing either side.

## Authentication

Use Supabase Auth from the browser with the project's publishable key only.

Supported methods:
- Email + password sign-up.
- Email + password sign-in.
- Google OAuth.

The app must handle email confirmation, OAuth redirects, expired sessions, sign-out, and network errors without losing local progress. Do not put a Supabase secret/service-role key in browser code, the repository, or Vercel client-side environment variables.

Google sign-in requires Google to be enabled as an Auth provider in the Supabase dashboard, Google OAuth credentials to be configured there, and the production/development redirect URLs to be allow-listed. These are dashboard/provider-owner actions and are not assumed to be configured.

## Local-first progress and safe merge

Keep the existing `lq` localStorage object as the offline source of truth while adding sync.

Do not upload an aggregate XP or gem total repeatedly. That would duplicate rewards during retries or on multiple devices.

The planned sync model is an append-only, idempotent event ledger. Every event receives a stable UUID generated once on the device and reused on retries. The database enforces uniqueness per user and event ID.

Event categories:
- XP earned: positive immutable reward event.
- Gems earned and gems spent: separate immutable ledger entries; spending is not represented by overwriting a total.
- Lesson completed: unique language + lesson completion.
- Achievement unlocked: unique achievement identifier.
- Activity: local calendar date used to derive streaks.
- Speed-round best: maximum score, never a sum.
- Language selection and daily goal: timestamped preferences where the latest valid update wins.

Guest migration:
1. Read and validate the existing `lq` state.
2. Convert its current totals and completion state into one-time baseline events with stable IDs.
3. Upload with conflict-safe upserts / unique constraints.
4. Fetch cloud events and merge by event ID.
5. Rebuild derived totals from the merged ledger.
6. Keep the local state until the server confirms the migration and merged state has been saved locally.
7. Make retries safe so an interrupted migration cannot duplicate rewards.

Do not silently delete local progress on sign-out. The app should clearly distinguish local guest progress from the signed-in account's cloud progress.

## Database security

- All user-owned rows are keyed to `auth.uid()`.
- Enable RLS on every exposed table.
- Policies must restrict SELECT and INSERT to the owner.
- Prefer append-only events: no client UPDATE or DELETE grants/policies for the ledger.
- Never trust user-editable profile metadata for authorization.
- No service-role key in the client.
- Verify policies and run Supabase security advisors before production use.

## Release gates / actions requiring owner setup

The code branch can be prepared independently. These steps require explicit project-owner action:
- Apply the reviewed database migration to the hosted Supabase project.
- Enable/configure Google as an Auth provider and register its OAuth credentials/redirects.
- Add the public Supabase URL and publishable key to the deployment configuration if they are not intentionally embedded as public client config.

No hosted database schema, Auth provider, or project settings are changed by this plan.
