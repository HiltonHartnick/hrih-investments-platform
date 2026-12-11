# Membership authentication rollout

## Status

This is an implementation gate and security checklist, not a claim that authentication is live. The membership Vercel project currently has no Supabase environment variables, and no sign-in, registration, session, or account route should be presented as operational until the checks below pass.

## Project configuration required

Configure these values in the membership Vercel project only after confirming the target project and deployment scope:

- `NEXT_PUBLIC_SUPABASE_URL`: the HRIH platform Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: that project's publishable key.

The publishable key is intended for browser use. Never put a Supabase secret or service-role key in a `NEXT_PUBLIC_*` variable, client bundle, browser storage, or public repository. Keep any privileged key server-only and introduce it only for a documented server-side operation that cannot be performed under user-scoped RLS.

## Required implementation pattern

Use the supported `@supabase/ssr` integration for Next.js:

1. A request-scoped browser client using `createBrowserClient`.
2. A request-scoped server client using `createServerClient` and the Next.js cookie store.
3. A Next.js Proxy that refreshes the session and propagates cookie updates and cache headers.
4. Validate server-side identity with `supabase.auth.getClaims()` (or `getUser()` where an authoritative live user lookup is required). Do not use `getSession()` as a server-side authorization check.
5. Mark authenticated pages and responses dynamic and non-cacheable. Never share a Supabase client or user session in module-level state across requests.

Use the current official guide when implementing, because Next.js and Supabase SSR interfaces can change:
https://supabase.com/docs/guides/auth/server-side/creating-a-client

## Authorization rules

- Enforce access in database RLS, not only in page components or navigation.
- User-owned rows must be scoped with `auth.uid() = user_id` (or the actual owner column for the table).
- UPDATE policies must include both `USING` and `WITH CHECK` ownership predicates.
- Never authorize from user-editable `user_metadata` / `raw_user_meta_data`. Use trusted server-managed authorization data only.
- Keep membership tier and role changes server-controlled; a user must not be able to promote their own profile or membership by editing client-submitted fields.
- Keep public catalogue reads restricted to active public-tier products. Do not expose private file paths or member-only catalogue rows.

## Rollout sequence

1. Confirm the target Supabase project and obtain its publishable key through the project's Connect dialog.
2. Confirm Auth email/SMTP settings, redirect URLs, and whether email confirmation is required.
3. Confirm leaked-password protection is enabled before opening public registration.
4. Add pinned `@supabase/ssr` and `@supabase/supabase-js` dependencies and commit a regenerated workspace lockfile.
5. Implement sign-in, sign-up, sign-out, password recovery, and the PKCE callback using official SSR patterns.
6. Protect the account area server-side and test unauthenticated, authenticated, expired-session, and sign-out cases.
7. Verify RLS using two separate test users; prove neither can read or mutate the other's profile, orders, memberships, or downloads.
8. Keep checkout, membership provisioning, and file delivery disabled until payment verification and ownership tests pass.
9. Deploy to a preview first. Promote only after the complete test matrix passes.

## Acceptance tests

- Missing environment values fail safely with a clear unavailable state; no credentials appear in logs.
- A visitor cannot access account or member-only routes without a validated session.
- A signed-in user sees only rows allowed by RLS for their own identity and membership.
- Tampering with a submitted user ID, role, tier, order ID, or file path does not grant access.
- Session refresh updates cookies and prevents shared caching of authenticated responses.
- Password reset and confirmation links return to an allowlisted application URL.
- Sign-out invalidates the browser session and protected routes reject the old session.
- No service-role key is delivered to the browser.

## Current blockers

- Membership Vercel project environment is empty.
- Auth email/SMTP and redirect settings have not been verified for this application.
- The repository lockfile does not yet include the TypeScript/type packages already declared in the web workspace; dependency pinning and lockfile regeneration must be completed before adding Supabase packages.
- No end-to-end auth or two-user RLS test has been run for the marketplace application.

