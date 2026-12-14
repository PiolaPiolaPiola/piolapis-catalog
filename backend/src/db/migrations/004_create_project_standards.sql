-- Standards are configured per project (the mockup keeps one rule set per project).
-- This file replaces the earlier global `standards` table; it was never applied to RDS.
CREATE TABLE IF NOT EXISTS project_standards (
  project_id uuid PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  config jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
