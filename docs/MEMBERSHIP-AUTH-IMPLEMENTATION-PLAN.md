# Membership authentication implementation plan

## Current verified state

- The membership app is a Next.js App Router workspace at `apps/web`.
- The intended Supabase project is `hrih-platform` (`gwhzjfkpmxbhkqfrkwsn`), currently healthy in `eu-west-1`.
- The project has an active publishable API key. Use the default publishable key for the HRIH marketplace; never use the legacy anon key for new work when a publishable key is available.
- The Vercel membership project currently has no environment variables configured. The public catalogue therefore cannot reach Supabase until its two public variables are configured.
- No authentication implementation or account dashboard is currently present in the storefront branch.

## Required environment

Configure these values in the membership Vercel project, for Preview first and Production only after an approved release:

- `NEXT_PUBLIC_SUPABASE_URL`: the project API URL from Supabase Project Connect.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the active default publishable key from Supabase API Keys.

These are public client configuration values, not service-role credentials. Never add a service-role or secret key to a `NEXT_PUBLIC_` variable or browser bundle. Do not commit key values to Git.

## Implementation sequence

1. Pin `@supabase/ssr` and `@supabase/supabase-js` to compatible exact versions; regenerate and commit the workspace lockfile. Remove floating `latest` dependency declarations as part of the same dependency hygiene change.
2. Add request-scoped browser and server Supabase clients under `apps/web/src/lib/supabase/`.
3. Add the current Next.js request proxy/session-refresh integration. Validate JWT claims with `supabase.auth.getClaims()`; do not use `getSession()` as server-side authorization.
4. Add email sign-up/sign-in and an auth confirmation route. Verify redirect URLs and email templates in Supabase before enabling public registration.
5. Build the member account page using the authenticated subject ID. Read profile rows only where `profiles.id = auth.uid()`; read memberships and orders only where `user_id = auth.uid()`.
6. Enforce access in the database with RLS. UI hiding is not authorization. Do not trust user-editable `user_metadata` or a client-supplied role/tier. Privileged roles must be assigned and checked server-side using trusted authorization data.
7. Add sign-out, expired-link, invalid-session, and account-empty states.
8. Test with two separate accounts: each can read/update only their own profile and read only their own memberships/orders. Confirm anonymous users cannot access member data.
9. Only after Preview tests pass, configure Production environment values and deploy through an approved release.

## Data model notes

- `profiles.id` is the profile owner key and should match the Supabase Auth user UUID.
- `memberships.user_id` and `orders.user_id` are ownership keys.
- A membership tier shown in the account area must be derived from an authorized membership record, not a browser form field or an editable profile attribute.
- The public catalogue remains a separate anonymous read path restricted to active public-tier products. It must never select `file_url` or expose member-only inventory.

## Release gate

Authentication is not considered complete until the two-account RLS isolation test, email confirmation flow, sign-out, and production build all pass. Environment configuration and production release remain separate approval steps.
