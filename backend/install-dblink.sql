-- Install dblink extension for PostgreSQL
-- This is required for triggers that use dblink_exec()

-- Connect to your database first, then run this:
CREATE EXTENSION IF NOT EXISTS dblink;

-- Verify installation:
SELECT * FROM pg_extension WHERE extname = 'dblink';
