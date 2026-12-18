-- B01: enable pgvector in the dedicated Sentinel AI Service database.
-- Executed by the official postgres entrypoint only when the volume is first created.
CREATE EXTENSION IF NOT EXISTS vector;
