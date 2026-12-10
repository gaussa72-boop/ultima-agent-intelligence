-- ULTIMA Knowledge & Data Platform — PostgreSQL schema v1
-- Apply only after DATABASE_URL is configured on the private backend.
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS citext;

CREATE TABLE IF NOT EXISTS sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug citext UNIQUE NOT NULL,
  name text NOT NULL,
  url text NOT NULL,
  category text NOT NULL DEFAULT 'project',
  owner_repo text,
  render_service_id text,
  enabled boolean NOT NULL DEFAULT true,
  show_in_directory boolean NOT NULL DEFAULT true,
  integration_status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (url ~ '^https://')
);
CREATE INDEX IF NOT EXISTS sites_directory_idx ON sites(enabled, show_in_directory, name);

CREATE TABLE IF NOT EXISTS content_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_system text NOT NULL,
  source_id text,
  site_id uuid REFERENCES sites(id) ON DELETE SET NULL,
  content_type text NOT NULL CHECK (content_type IN ('update','report','story','forum_post','comment','article','idea','event','document','other')),
  title text NOT NULL,
  body text NOT NULL,
  summary text,
  language text NOT NULL DEFAULT 'de',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','review','published','archived','rejected')),
  visibility text NOT NULL DEFAULT 'private' CHECK (visibility IN ('private','internal','public')),
  author_type text NOT NULL DEFAULT 'system',
  author_id text,
  tags text[] NOT NULL DEFAULT '{}',
  metadata jsonb NOT NULL DEFAULT '{}',
  content_hash text NOT NULL,
  occurred_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(source_system, source_id),
  UNIQUE(source_system, content_hash)
);
CREATE INDEX IF NOT EXISTS content_items_type_date_idx ON content_items(content_type, created_at DESC);
CREATE INDEX IF NOT EXISTS content_items_status_idx ON content_items(status, visibility);
CREATE INDEX IF NOT EXISTS content_items_tags_idx ON content_items USING gin(tags);
CREATE INDEX IF NOT EXISTS content_items_search_idx ON content_items USING gin(to_tsvector('german', coalesce(title,'') || ' ' || coalesce(body,'')));

CREATE TABLE IF NOT EXISTS ingestion_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_key citext UNIQUE NOT NULL,
  display_name text NOT NULL,
  source_kind text NOT NULL,
  endpoint_url text,
  enabled boolean NOT NULL DEFAULT false,
  config jsonb NOT NULL DEFAULT '{}',
  last_cursor text,
  last_success_at timestamptz,
  last_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS automation_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_key text UNIQUE NOT NULL,
  job_type text NOT NULL,
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','running','succeeded','failed','cancelled')),
  scheduled_for timestamptz,
  started_at timestamptz,
  finished_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  input jsonb NOT NULL DEFAULT '{}',
  output jsonb NOT NULL DEFAULT '{}',
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS automation_jobs_queue_idx ON automation_jobs(status, scheduled_for);

CREATE TABLE IF NOT EXISTS audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_type text NOT NULL,
  actor_id text,
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id text,
  result text NOT NULL DEFAULT 'success',
  details jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS audit_events_created_idx ON audit_events(created_at DESC);

CREATE TABLE IF NOT EXISTS story_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  schedule_key citext UNIQUE NOT NULL,
  label text NOT NULL,
  cron_expression text NOT NULL,
  timezone text NOT NULL DEFAULT 'Europe/Berlin',
  theme_prompt text NOT NULL,
  target_site_id uuid REFERENCES sites(id) ON DELETE SET NULL,
  enabled boolean NOT NULL DEFAULT true,
  require_review boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
DROP TRIGGER IF EXISTS sites_updated_at ON sites;
CREATE TRIGGER sites_updated_at BEFORE UPDATE ON sites FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS content_items_updated_at ON content_items;
CREATE TRIGGER content_items_updated_at BEFORE UPDATE ON content_items FOR EACH ROW EXECUTE FUNCTION set_updated_at();
DROP TRIGGER IF EXISTS ingestion_sources_updated_at ON ingestion_sources;
CREATE TRIGGER ingestion_sources_updated_at BEFORE UPDATE ON ingestion_sources FOR EACH ROW EXECUTE FUNCTION set_updated_at();
