# HRIH Consulting — Yoco checkout rollout

This branch adds a server-side checkout foundation, an isolated order ledger, signed-webhook processing, and private signed-link delivery. It is **not live** until the setup and tests below are completed.

## Environment variables
Set these on the HRIH Consulting Vercel project (Preview first):
- `YOCO_SECRET_KEY`: Yoco test secret key (server-only)
- `YOCO_WEBHOOK_SECRET`: webhook signing secret returned by Yoco (server-only)
- `SUPABASE_URL`: dedicated Consulting Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: dedicated project's service-role key (server-only)
- `NEXT_PUBLIC_SITE_URL`: `https://consulting.hrihinvestments.net.za`

Do not use credentials for HRIH client/member/CRM data. The order ledger must live in a separate Consulting project/database.

## Database and files
1. Review and apply `supabase/migrations/202612040001_consulting_yoco_orders.sql` to the dedicated Consulting project only.
2. Confirm RLS is enabled and anon/authenticated have no grants on either order table or the RPC.
3. Upload the final PDFs to the private `hrih-consulting-products` bucket:
   - `products/01_SME_Business_Toolkit.pdf`
   - `products/02_Business_Plan_Builder.pdf`
   - `products/03_12_Month_Cash_Flow_Planner.pdf`
   - `products/04_Financial_Statements_Template_Pack.pdf`
   - `products/05_Tender_Readiness_Toolkit.pdf`
   - `products/06_Business_Administration_Pack.pdf`

## Yoco webhook
Register `https://consulting.hrihinvestments.net.za/api/consulting/yoco-webhook` with the Yoco Checkout API. Subscribe to `payment.succeeded`, `payment.failed`, and `checkout.expired`. Save the one-time `whsec_` secret in `YOCO_WEBHOOK_SECRET`. Use a webhook secret associated with the same Yoco mode as the checkout key.

## Release tests
- Invalid product IDs and invalid email addresses rejected.
- Product amounts come only from the server catalogue; no browser-supplied price is trusted.
- Checkout session and pending order are created before redirect.
- Webhook signature and three-minute replay window are enforced against the raw request body.
- Successful checkout is re-fetched from Yoco; ID, amount and currency must match the pending order.
- Webhook events are idempotent; duplicate event IDs do not reprocess.
- Download requires the random bearer token, a paid order, and a five-minute signed URL from private storage.
- Success redirect alone never marks an order paid.
- Test success, failure, cancellation, expiry, forged signature, stale timestamp, duplicate event, amount mismatch, wrong token, unpaid download, and missing configuration.

## Not yet done
- No migration has been applied, no Yoco webhook registered, no credentials added, no PDFs uploaded, and no live/test payment run from this branch.
- Transactional email delivery is not wired. The first delivery channel is the secure order-return page and protected download endpoint.
- Prices are proposed launch prices; confirm them before enabling live payments.
- PayPal remains a future provider option; this data model is provider-neutral enough to add it without replacing the order ledger.
