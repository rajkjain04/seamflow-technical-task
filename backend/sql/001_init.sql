-- backend/sql/001_init.sql
-- Tables for the Hot Dog API, in the default schema of the project's own database.
-- Idempotent: safe to run again.
CREATE TABLE IF NOT EXISTS classifications (
  id              uuid        PRIMARY KEY,                -- uuid4() in the route
  created_at      timestamptz NOT NULL DEFAULT now(),
  verdict         text        NOT NULL,                   -- 'hot_dog' | 'not_hot_dog'
  subject         text        NOT NULL,
  explanation     text        NOT NULL,
  confidence      text        NOT NULL,                   -- 'high' | 'medium' | 'low'
  content_safety  text        NOT NULL,                   -- 'ok' | 'sensitive'
  consistent      boolean     NOT NULL,
  result          jsonb       NOT NULL,                   -- full validated model output
  image_sha256    text        NOT NULL,
  image_key       text        NOT NULL,                   -- images/<sha256>.jpg: a key, never a URL
  image_bytes     integer     NOT NULL,
  image_width     integer     NOT NULL,
  image_height    integer     NOT NULL,
  thumb_b64       text        NOT NULL,                   -- 96 px JPEG for the audit list
  model           text        NOT NULL,                   -- the model that served, not the one requested
  prompt_version  text        NOT NULL,
  schema_version  text        NOT NULL,
  policy_version  text        NOT NULL,
  latency_ms      integer     NOT NULL,
  input_tokens    integer     NOT NULL,
  output_tokens   integer     NOT NULL,
  source          text        NOT NULL,                   -- 'upload' | 'sample' | 'smoke' | 'eval'
  ip_hash         text        NOT NULL
);
CREATE INDEX IF NOT EXISTS classifications_created_idx ON classifications (created_at DESC);
CREATE INDEX IF NOT EXISTS classifications_image_idx ON classifications (image_sha256);

CREATE TABLE IF NOT EXISTS rate_limits (                  -- mutable counters, not a record table
  bucket        text        NOT NULL,
  window_start  timestamptz NOT NULL,
  hits          integer     NOT NULL,
  PRIMARY KEY (bucket, window_start)
);
