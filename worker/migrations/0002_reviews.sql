-- Client reviews: anyone can leave one, the master publishes it from the cabinet.
CREATE TABLE reviews (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  text TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'hidden')),
  -- SHA-256 of the sender's IP (never the IP itself), only for the per-IP rate limit.
  ip_hash TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL
);

CREATE INDEX reviews_status ON reviews (status, created_at);
CREATE INDEX reviews_ip ON reviews (ip_hash, created_at);
