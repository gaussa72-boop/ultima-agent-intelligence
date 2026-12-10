# ULTIMA Knowledge & Data Platform

Central content archive and service directory for the ULTIMA ecosystem.

## Architecture
- PostgreSQL is the source of truth for content, metadata, site registry, ingestion cursors, automation runs and audit events.
- GitHub is the versioned code/schema repository and receives curated, non-secret Markdown/JSON exports. It is not the live database.
- A private ingestion API accepts authenticated events from Update Matrix, ULTIMA, AUREALIS, IONOS, forums and publishing systems.
- A scheduled worker creates four daily story drafts and ingests reports/updates. Publishing is a separate approval step.
- Every site can embed the shared navigation + cookie preferences widget. Site-specific consent is stored per origin; no cross-domain consent is assumed.
- New websites register through the central sites API and appear in the directory after validation.

## Data types
`content_items`: updates, reports, stories, forum posts/comments, articles, ideas, events and documents.
`sites`: canonical website registry and integration state.
`ingestion_sources`: connected source systems and sync cursors.
`automation_jobs`: idempotent job queue and execution history.
`story_schedules`: morning/noon/evening/night editorial schedule.
`audit_events`: auditable record of ingestion and administrative actions.

## Security
- Keep DATABASE_URL, model API keys, GitHub tokens and service-to-service secrets in Render secret environment variables only.
- Never put secrets in browser code, Git commits, exports or logs.
- Authenticate ingestion endpoints; use scoped per-site tokens and rotate them.
- Validate source payloads, rate-limit writes, deduplicate using source IDs/content hashes.
- Private/internal content must never be exported to a public GitHub repository.
- Cookie preferences are stored separately per website origin. Non-essential analytics/marketing remain off until consent.
- Stories and reports are created as drafts; public publishing requires an explicit approval workflow.

## Deployment prerequisites
1. Create a persistent PostgreSQL instance in Frankfurt and approve its recurring plan cost.
2. Configure DATABASE_URL on the private API/worker; never expose it to static sites.
3. Apply `schema/001_core.sql` once.
4. Add scoped service tokens and source adapters for the Update Matrix, Mission Archiv, forums and content sites.
5. Configure a scheduled worker and test ingestion, deduplication, backups, restore and access control.
6. Only after tests, enable site integrations.

## Current status
Schema and shared website-shell source are prepared in this repository. No production database is connected yet. Existing Render databases were found suspended or expiring; none was silently reactivated or repurposed.
