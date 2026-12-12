-- Schema für die Testdatenbank (SQLite). Gleiche Struktur wie schema/postgres.sql.
CREATE TABLE IF NOT EXISTS orte (
  schluessel     TEXT PRIMARY KEY,
  art            TEXT NOT NULL CHECK (art IN ('osm', 'neu')),
  objekt_typ     TEXT,
  objekt_id      INTEGER,
  lat            REAL NOT NULL,
  lon            REAL NOT NULL,
  name           TEXT,
  stufe          TEXT CHECK (stufe IS NULL OR stufe IN ('yes', 'limited', 'no')),
  status         TEXT NOT NULL DEFAULT 'offen' CHECK (status IN ('offen', 'freigegeben', 'abgelehnt')),
  quelle         TEXT CHECK (quelle IS NULL OR quelle IN ('auto', 'admin')),
  aktualisiert_ms INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS meldungen (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  ort_schluessel TEXT NOT NULL REFERENCES orte(schluessel) ON DELETE CASCADE,
  melder_hash    TEXT NOT NULL,
  stufe          TEXT NOT NULL CHECK (stufe IN ('yes', 'limited', 'no')),
  erstellt_ms    INTEGER NOT NULL,
  UNIQUE (ort_schluessel, melder_hash)
);
CREATE INDEX IF NOT EXISTS orte_freigegeben_lage ON orte (lat, lon) WHERE status = 'freigegeben';
CREATE INDEX IF NOT EXISTS orte_offen ON orte (aktualisiert_ms) WHERE status = 'offen';
