-- Indexes for the filters used by every project screen (list APIs, list entities).
-- Additive only: no data is changed.
CREATE INDEX IF NOT EXISTS projects_apis_project_id_idx ON projects_apis (project_id);
CREATE INDEX IF NOT EXISTS entities_project_id_idx ON entities (project_id);
