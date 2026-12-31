-- Schema des Meldedienstes für PostgreSQL. Die Datenbank ist nur im internen Netz erreichbar.
-- Zeitstempel als Millisekunden seit 1970 (bigint), damit das Schema auch bei MariaDB-Migration gleich bleibt.
CREATE TABLE IF NOT EXISTS orte (
  schluessel      text PRIMARY KEY,
  art             text NOT NULL CHECK (art IN ('osm', 'neu')),
  objekt_typ      text,
  objekt_id       bigint,
  lat             double precision NOT NULL,
  lon             double precision NOT NULL,
  name            text,
  stufe           text CHECK (stufe IN ('yes', 'limited', 'no')),
  status          text NOT NULL DEFAULT 'offen' CHECK (status IN ('offen', 'freigegeben', 'abgelehnt')),
  quelle          text CHECK (quelle IN ('auto', 'admin')),
  aktualisiert_ms bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS meldungen (
  id             bigserial PRIMARY KEY,
  ort_schluessel text NOT NULL REFERENCES orte(schluessel) ON DELETE CASCADE,
  melder_hash    text NOT NULL,
  stufe          text NOT NULL CHECK (stufe IN ('yes', 'limited', 'no')),
  erstellt_ms    bigint NOT NULL,
  UNIQUE (ort_schluessel, melder_hash)
);
CREATE INDEX IF NOT EXISTS orte_freigegeben_lage ON orte (lat, lon) WHERE status = 'freigegeben';
CREATE INDEX IF NOT EXISTS orte_offen ON orte (aktualisiert_ms) WHERE status = 'offen';

-- Hindernis-Meldungen (ab 0.6.0), getrennt von den Ortsmeldungen.
CREATE TABLE IF NOT EXISTS hindernisse (
  schluessel      text PRIMARY KEY,
  art             text NOT NULL CHECK (art IN ('osm', 'neu')),
  objekt_typ      text,
  objekt_id       bigint,
  lat             double precision NOT NULL,
  lon             double precision NOT NULL,
  typ             text,
  angabe          text CHECK (angabe IN ('da', 'weg', 'defekt')),
  status          text NOT NULL DEFAULT 'offen' CHECK (status IN ('offen', 'freigegeben', 'abgelehnt')),
  quelle          text CHECK (quelle IN ('auto', 'admin')),
  aktualisiert_ms bigint NOT NULL
);
CREATE TABLE IF NOT EXISTS hindernis_meldungen (
  id             bigserial PRIMARY KEY,
  ort_schluessel text NOT NULL REFERENCES hindernisse(schluessel) ON DELETE CASCADE,
  melder_hash    text NOT NULL,
  angabe         text NOT NULL CHECK (angabe IN ('da', 'weg', 'defekt')),
  erstellt_ms    bigint NOT NULL,
  UNIQUE (ort_schluessel, melder_hash)
);
