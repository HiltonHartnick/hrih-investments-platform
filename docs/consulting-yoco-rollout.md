# HRIH Consulting — Yoco checkout rollout

The Consulting order ledger and product-file store use the dedicated Neon PostgreSQL project configured through the Vercel server-only `DATABASE_URL`. No HRIH client, member, CRM or marketplace database is used.

## Vercel environment
Configure the following on the HRIH Consulting project:
- `DATABASE_URL`: existing dedicated Neon connection (server-only; never expose as NEXT_PUBLIC).
- `YOCO_SECRET_KEY`: Yoco test secret key for sandbox; later replace with live key after domain verification.
- `YOCO_WEBHOOK_SECRET`: Standard Webhooks signing secret issued by Yoco for the matching test/live mode.
- `NEXT_PUBLIC_SITE_URL`: `https://consulting.hrihinvestments.net.za`.

Do not copy credentials into GitHub, source files, build logs or browser code.

## Database and product files
Apply the migration `supabase/migrations/202612040001_consulting_yoco_orders.sql` to the dedicated Neon project's production branch only. Despite the legacy folder name, this is plain PostgreSQL SQL and does not require Supabase.
Upload final approved PDFs into `hrih_consulting.product_files` using parameterised SQL and base64 decoding:
`INSERT INTO hrih_consulting.product_files (product_id, file_name, pdf_data) VALUES ($1, $2, decode($3, 'base64')) ON CONFLICT (product_id) DO UPDATE SET file_name = EXCLUDED.file_name, pdf_data = EXCLUDED.pdf_data, updated_at = now();`
The table is private to the database schema. The application serves files only after checking the paid order and the per-order random download token.

## Yoco webhook
Register `https://consulting.hrihinvestments.net.za/api/consulting/yoco-webhook` with the Yoco Checkout API. Subscribe to `payment.succeeded`, `payment.failed`, `refund.succeeded`, and `refund.failed`. Save the one-time `whsec_` secret in `YOCO_WEBHOOK_SECRET`. Use a webhook secret associated with the same Yoco mode as the checkout key.

## Release tests
- Invalid product IDs and invalid email addresses rejected.
- Product amounts come only from the server catalogue; no browser-supplied price is trusted.
- Checkout session and pending order are created before redirect.
- Webhook signature and three-minute replay window are enforced against the raw body.
- Successful checkout is re-fetched from Yoco; checkout ID, order metadata, amount and currency must match.
- Webhook events are idempotent; duplicate event IDs do not reprocess.
- Download requires the random bearer token, a paid order, and a valid private PDF stored in Neon.
- Success redirect alone never marks an order paid.
- Refund confirmation revokes future downloads.
- Test success, failure, cancellation, forged signature, stale timestamp, duplicate event, amount mismatch, wrong token, unpaid download, missing PDF and missing configuration.

## Not yet done
- Yoco credentials and webhook registration are not configured.
- The six final PDF files have not yet been inserted into the private product-file table.
- No sandbox transaction has been run.
- Proposed product prices still require final confirmation before enabling live payments.
- Email receipts and customer download emails remain a later enhancement; secure post-payment download is the initial fulfilment channel.
