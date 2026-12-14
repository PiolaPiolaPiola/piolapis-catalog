CREATE TABLE IF NOT EXISTS projects_endpoints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  api_id uuid NOT NULL REFERENCES projects_apis(id) ON DELETE CASCADE,
  method text NOT NULL,
  path text NOT NULL,
  summary text,
  description text,
  parameters jsonb NOT NULL DEFAULT '[]'::jsonb,
  request_body jsonb,
  responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS projects_endpoints_api_id_idx ON projects_endpoints (api_id);
