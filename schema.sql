-- Extra Life database (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS games (
  id          TEXT PRIMARY KEY,           -- url slug, e.g. beat-the-boss-2
  title       TEXT NOT NULL,
  year        INTEGER,
  genre       TEXT,
  blurb       TEXT,
  status      TEXT NOT NULL DEFAULT 'working',  -- working | ready
  version     TEXT,
  min_android TEXT,
  color       TEXT,
  apk_key     TEXT,                       -- R2 object key of the APK
  apk_size    INTEGER,
  cover_key   TEXT,                       -- R2 object key of the cover image
  downloads   INTEGER NOT NULL DEFAULT 0,
  sort        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS requests (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  title       TEXT NOT NULL,
  title_key   TEXT NOT NULL UNIQUE,       -- normalised title, stops duplicates
  note        TEXT,
  status      TEXT NOT NULL DEFAULT 'open',  -- open | working | revived | rejected
  votes       INTEGER NOT NULL DEFAULT 0,
  ip_hash     TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS votes (
  request_id  INTEGER NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  voter_hash  TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (request_id, voter_hash)
);

CREATE INDEX IF NOT EXISTS requests_by_votes ON requests(status, votes DESC);
CREATE INDEX IF NOT EXISTS requests_by_ip ON requests(ip_hash, created_at);

INSERT OR IGNORE INTO games (id, title, year, genre, blurb, status, min_android, color, sort)
VALUES ('beat-the-boss-2', 'Beat the Boss 2', 2013, 'Arcade · Stress relief',
        'Take out a bad day on the boss with a ridiculous arsenal of weapons. Being rebuilt in modern Unity for 64-bit phones.',
        'working', 'Android 7.0+', '#ff3b5c', 0);
