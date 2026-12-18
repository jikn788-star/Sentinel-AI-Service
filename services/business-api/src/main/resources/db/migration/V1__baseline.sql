-- B01 infrastructure baseline (no business domain tables yet).
-- Requires PostgreSQL 17 with pgvector.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE platform_metadata (
    meta_key varchar(128) PRIMARY KEY,
    meta_value text NOT NULL,
    updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO platform_metadata (meta_key, meta_value)
VALUES ('schema_baseline', 'B01')
ON CONFLICT (meta_key) DO NOTHING;
