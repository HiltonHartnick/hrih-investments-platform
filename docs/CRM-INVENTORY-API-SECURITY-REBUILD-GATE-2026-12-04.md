# HRIH CRM Inventory API — Security and Rebuild Gate

**Date:** 4 December 2026  
**Repository:** HiltonHartnick/hrih-investments-platform  
**Status:** The earlier inventory route is removed from the current website development branch. No replacement API is active.

## Why the old route was removed

The former `POST /api/v1/crm/inventory` implementation accepted a static shared internal API key and wrote directly to a database model. It did not establish a sufficiently complete service identity, request signing, replay protection, schema validation, tenant authorization, audit trail or rate-limit model for a production integration.

Removing an unsafe write endpoint is not the same as completing the CRM integration. The endpoint must remain unavailable until the replacement is implemented and tested.

## Required replacement controls

1. Authenticate the calling service using a dedicated service identity and rotatable secret; never reuse a client-facing password or expose the secret in browser code.
2. Sign requests with a timestamp and unique nonce; reject stale timestamps and replayed nonces.
3. Validate payloads with a strict schema, enforce size limits and reject unknown fields.
4. Authorize the caller for the specific inventory operation and tenant; do not trust a client-supplied tenant ID.
5. Use least-privilege database access and row-level security; do not expose service-role credentials.
6. Make writes idempotent using a stable external item identifier.
7. Record actor, source system, operation, result and correlation ID in an audit log without logging secrets.
8. Apply rate limits, abuse controls, safe error responses and monitoring.
9. Add contract tests, unauthorized/replay/tenant-isolation tests and integration tests against a dedicated non-production database.
10. Document rollback and credential rotation before activation.

## Data separation

HRIH client and CRM records must remain in their approved production environment. SME Forum/Sakekamer member data and Alexandria community/archive data must remain in their own dedicated and isolated environments. The corporate website must not become a backdoor into any of those systems.

## Release gate

The inventory API must not be re-enabled until the security design, database permissions, tenant boundaries, tests and monitoring have been reviewed. No production database migration or credential changes are authorised by this document.
