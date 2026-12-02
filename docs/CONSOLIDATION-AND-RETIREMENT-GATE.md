# Corporate Website — Consolidation and Retirement Gate

**Audit date:** 2026-12-02  
**Status:** Preserve; migration review pending.

## Canonical-source note
Canonical corporate website source candidate. hrih-platform is a separate repository and must be compared before any merge; preserve corporate domain, SEO and compliance content.

## Mandatory preservation checks
Before copying, merging, archiving or deleting any related source:
1. Compare complete repository trees, not only README/package files.
2. Inventory all branches, tags, commits, open pull requests, releases, GitHub Actions, issue history and deployment configuration.
3. Compare migrations, database schemas, RLS policies, storage buckets, edge/serverless functions and scheduled jobs.
4. Record required environment-variable names, domains, webhooks, OAuth callbacks and payment-provider configuration. Never copy secret values into source control.
5. Copy unique required files into this repository using reviewed commits; do not overwrite newer target files with older duplicates.
6. Verify target typecheck, lint, tests and production build where the environment permits. Record failures honestly.
7. Verify production domain, authentication, authorization, payments, webhook signatures and data access before retiring an old deployment.
8. Preserve repository history with a mirror/archive or documented migration; a file copy alone is not history preservation.
9. Confirm database/storage backups and rollback route before retiring infrastructure.
10. Obtain explicit owner approval for the specific destructive action.

## Current action
No related repository, branch, Vercel project, domain, database or storage resource is authorized for deletion by this note. The central register is `HiltonHartnick/Projects/docs/REPOSITORY-CONSOLIDATION-REGISTER.md`.
