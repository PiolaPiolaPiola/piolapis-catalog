CREATE TABLE IF NOT EXISTS projects_apis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  version text NOT NULL,
  owner text,
  base_path text NOT NULL DEFAULT '/',
  open_api_document text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT projects_apis_project_name_version_unique UNIQUE (project_id, name, version)
);
