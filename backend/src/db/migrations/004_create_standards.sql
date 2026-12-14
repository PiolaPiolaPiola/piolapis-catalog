CREATE TABLE IF NOT EXISTS standards (
  id integer PRIMARY KEY CHECK (id = 1),
  config jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
