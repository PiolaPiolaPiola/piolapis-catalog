-- Entity dictionary per project (Data-First). Fields are stored as JSON, normalized by the backend.
CREATE TABLE IF NOT EXISTS entities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  table_name text NOT NULL,
  source text NOT NULL CHECK (source IN ('ddl', 'mermaid', 'dbml', 'manual')),
  fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entities_project_name_unique UNIQUE (project_id, name)
);
