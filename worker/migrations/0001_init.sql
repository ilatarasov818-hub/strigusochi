-- Bookings and the master's settings for the online booking API.
CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  service_id TEXT NOT NULL,
  service_name TEXT NOT NULL,
  price INTEGER NOT NULL,
  date TEXT NOT NULL,
  start INTEGER NOT NULL,
  duration INTEGER NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  comment TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('active', 'cancelled')),
  cancelled_by TEXT,
  created_at TEXT NOT NULL
);

-- Last line of defence against double booking: one active booking per start time.
-- Overlaps of different lengths are blocked by the conditional INSERT/UPDATE in store.ts.
CREATE UNIQUE INDEX bookings_active_start ON bookings (date, start) WHERE status = 'active';
CREATE INDEX bookings_date ON bookings (date);

-- Key/value: 'business' (settings JSON from the cabinet), 'notify_chat_id'.
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
