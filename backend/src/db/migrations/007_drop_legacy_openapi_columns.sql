-- DESTRUCTIVE: removes the raw OpenAPI storage replaced by the `contract` column in 006.
-- Do not apply to RDS without approval: it deletes the stored OpenAPI documents and parameters.
ALTER TABLE projects_endpoints
  DROP COLUMN IF EXISTS parameters,
  DROP COLUMN IF EXISTS request_body,
  DROP COLUMN IF EXISTS responses,
  DROP COLUMN IF EXISTS description;

ALTER TABLE projects_apis
  DROP COLUMN IF EXISTS open_api_document;
