-- Non-destructive: adds the normalized contract model used by the audit, patches and exports.
ALTER TABLE projects_apis
  ADD COLUMN IF NOT EXISTS protocol text NOT NULL DEFAULT 'REST',
  ADD COLUMN IF NOT EXISTS adr jsonb NOT NULL DEFAULT '[]'::jsonb,
  ALTER COLUMN open_api_document DROP NOT NULL;

ALTER TABLE projects_endpoints
  ADD COLUMN IF NOT EXISTS contract jsonb NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX IF NOT EXISTS projects_endpoints_api_method_path_unique
  ON projects_endpoints (api_id, method, path);
