# HRIH Marketplace connection notes

## Public catalogue

The Next.js catalogue route reads from the existing Supabase `public.products` table using the Supabase Data API.

The query is restricted to:
- `is_active = true`
- `access_tier = public`
- A maximum of 24 records

The public page selects only `id`, `name`, `description`, `category`, `price`, and `is_featured`. It does not request `file_url`, member-only records, order data, or profile data.

The existing `Public read products` RLS policy permits SELECT only when `is_active = true`. The page applies the additional public-tier filter. No database policies or grants are changed by this application code.

## Required Vercel environment variables

Configure these in the Vercel project for the membership app:

- `NEXT_PUBLIC_SUPABASE_URL`: the project URL for the membership Supabase project.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: the project's publishable API key.

Use the publishable key, not a service-role or secret key. Never add a service-role key to a `NEXT_PUBLIC_` variable or browser bundle.

The route returns an explicit unavailable state when either variable is absent or the public Data API request fails. It does not fall back to sample products.

## Current data readiness

At the latest read-only database check, `public.products` contained 5 active public-tier listings. The separate `hrih_products` table contained 15 records but is protected by a corporate-access policy and is not queried by the public catalogue. The public page therefore uses only the 5 records permitted by the public product policy. Counts can change as listings are reviewed and published.

## Not yet implemented

This connection is read-only. It does not implement checkout, payment confirmation, file delivery, member authentication, membership provisioning, or product administration. Those features require their own server-side controls and verification before launch.
