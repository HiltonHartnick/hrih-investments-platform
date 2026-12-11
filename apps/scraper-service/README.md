# HRIH inventory metadata scraper

This service extracts publicly exposed product metadata from explicitly supplied URLs. It does not crawl websites, bypass access controls, scrape behind logins, or infer prices from page text.

## Safety controls

- HTTPS only; exact hostname allowlist via `SCRAPER_ALLOWED_HOSTS`.
- Checks each source's `robots.txt`; refuses when it cannot be checked or the requested path is disallowed.
- Blocks cross-host redirects and limits redirects, response size, request duration and request rate.
- Prefers Schema.org Product JSON-LD; falls back to Open Graph/title metadata.
- Missing structured price means manual review and no submission.
- Inventory submissions use the existing internal API key and remain inactive for review.
- No credentials or source URLs are hard-coded.

## Configuration

Set these server-side environment variables:

- `SCRAPER_ALLOWED_HOSTS`: comma-separated exact hostnames approved by HRIH.
- `INVENTORY_INGEST_URL`: HTTPS URL for the existing inventory receiver.
- `CRM_INTERNAL_API_KEY`: the receiver's internal bearer key.

Run with explicit URLs:

```sh
npm run start --workspace=apps/scraper-service -- https://approved.example/product-a
```

Run tests:

```sh
npm test --workspace=apps/scraper-service
```

Do not enable scheduled or bulk runs until HRIH has approved the source-host allowlist and confirmed each source's terms permit this limited metadata collection.
