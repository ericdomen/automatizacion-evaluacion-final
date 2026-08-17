-- Runs once on first container init (mounted into /docker-entrypoint-initdb.d).
-- Requires shared_preload_libraries=pg_stat_statements set via the postgres
-- command line (see docker-compose.metrics.yml) — the extension only loads
-- the tracking hooks if the library was preloaded at server start.
CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
