// Speicher auf SQLite (Testdatenbank). Gleiche Methoden wie speicher/postgres.mjs.
// Hinweis: node:sqlite arbeitet synchron. Transaktionen laufen daher nacheinander im selben Prozess.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';

export function oeffneSqlite(pfad) {
  const db = new DatabaseSync(pfad);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(readFileSync(new URL('../schema/sqlite.sql', import.meta.url), 'utf8'));
  return speicherVon(db);
}

function speicherVon(db) {
  const tx = {
    async anlegen(o) {
      db.prepare(`INSERT OR IGNORE INTO orte (schluessel, art, objekt_typ, objekt_id, lat, lon, name, aktualisiert_ms)
                  VALUES (?,?,?,?,?,?,?,?)`).run(o.schluessel, o.art, o.objektTyp, o.objektId, o.lat, o.lon, o.name, o.jetzt);
    },
    async meldungSpeichern(m) {
      db.prepare(`INSERT INTO meldungen (ort_schluessel, melder_hash, stufe, erstellt_ms) VALUES (?,?,?,?)
                  ON CONFLICT (ort_schluessel, melder_hash) DO UPDATE SET stufe = excluded.stufe, erstellt_ms = excluded.erstellt_ms`)
        .run(m.schluessel, m.melderHash, m.stufe, m.jetzt);
    },
    async meldungenFuer(schluessel) {
      return db.prepare('SELECT melder_hash AS melder, stufe, erstellt_ms FROM meldungen WHERE ort_schluessel = ?').all(schluessel);
    },
    async ortLesen(schluessel) {
      return db.prepare('SELECT status, quelle FROM orte WHERE schluessel = ?').get(schluessel) ?? null;
    },
    async ortSetzen(schluessel, {status, stufe, quelle, jetzt}) {
      db.prepare('UPDATE orte SET status = ?, stufe = ?, quelle = ?, aktualisiert_ms = ? WHERE schluessel = ?')
        .run(status, stufe, quelle, jetzt, schluessel);
    },
    async ortNameSetzen(schluessel, name) {
      db.prepare('UPDATE orte SET name = COALESCE(name, ?) WHERE schluessel = ?').run(name, schluessel);
    },
    async hindernisMelden(m) {
      db.prepare(`INSERT OR IGNORE INTO hindernisse (schluessel, art, objekt_typ, objekt_id, lat, lon, typ, aktualisiert_ms) VALUES (?,?,?,?,?,?,?,?)`)
        .run(m.schluessel, m.art, m.objektTyp, m.objektId, m.lat, m.lon, m.typ, m.jetzt);
      db.prepare(`INSERT INTO hindernis_meldungen (ort_schluessel, melder_hash, angabe, erstellt_ms) VALUES (?,?,?,?)
        ON CONFLICT (ort_schluessel, melder_hash) DO UPDATE SET angabe = excluded.angabe, erstellt_ms = excluded.erstellt_ms`)
        .run(m.schluessel, m.melderHash, m.angabe, m.jetzt);
    },
    async hindernisStimmen(schluessel) {
      return db.prepare('SELECT melder_hash AS melder, angabe AS stufe, erstellt_ms FROM hindernis_meldungen WHERE ort_schluessel = ?').all(schluessel);
    },
    async hindernisStimmenLoeschen(schluessel) {
      db.prepare('DELETE FROM hindernis_meldungen WHERE ort_schluessel = ?').run(schluessel);
    },
    async hindernisLesen(schluessel) {
      return db.prepare('SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, typ, angabe, status, aktualisiert_ms, quelle FROM hindernisse WHERE schluessel = ?').get(schluessel) ?? null;
    },
    async hindernisSetzen(schluessel, {status, stufe, quelle, jetzt}) {
      db.prepare('UPDATE hindernisse SET status = ?, angabe = ?, quelle = ?, aktualisiert_ms = ? WHERE schluessel = ?')
        .run(status, stufe, quelle, jetzt, schluessel);
    },
  };
  const stimmenVon = db.prepare('SELECT melder_hash AS melder, angabe AS stufe, erstellt_ms FROM hindernis_meldungen WHERE ort_schluessel = ?');
  const mitStimmen = o => ({...o, stimmen: stimmenVon.all(o.schluessel)});
  return {
    ...tx,
    // Einträge im Bereich samt Stimmen; was davon sichtbar ist, entscheidet lib/regeln.mjs.
    async hindernisseImBereich({sued, nord, west, ost}) {
      return db.prepare(`SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, typ, angabe, status, aktualisiert_ms FROM hindernisse WHERE status <> 'abgelehnt' AND lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?
        ORDER BY aktualisiert_ms DESC LIMIT 2000`).all(sued, nord, west, ost).map(mitStimmen);
    },
    async verwaltungHindernisse() {
      return db.prepare(`SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, typ, angabe, status, aktualisiert_ms FROM hindernisse WHERE status <> 'abgelehnt' ORDER BY status DESC, aktualisiert_ms DESC LIMIT 500`).all().map(mitStimmen);
    },
    async transaktion(fn) {
      db.exec('BEGIN');
      try { const r = await fn(tx); db.exec('COMMIT'); return r; }
      catch (e) { db.exec('ROLLBACK'); throw e; }
    },
    async freigegebeneOrte({sued, nord, west, ost}) {
      return db.prepare(`SELECT o.schluessel, o.art, o.objekt_typ, o.objekt_id, o.lat, o.lon, o.name, o.stufe,
          (SELECT count(*) FROM meldungen m WHERE m.ort_schluessel = o.schluessel) AS anzahl
        FROM orte o WHERE o.status = 'freigegeben' AND o.lat BETWEEN ? AND ? AND o.lon BETWEEN ? AND ?
        ORDER BY o.aktualisiert_ms DESC LIMIT 300`).all(sued, nord, west, ost);
    },
    async offeneOrte() {
      const orte = db.prepare(`SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, name, stufe, status
        FROM orte WHERE status = 'offen' ORDER BY aktualisiert_ms DESC LIMIT 200`).all();
      const stimmen = db.prepare('SELECT stufe, count(*) AS n FROM meldungen WHERE ort_schluessel = ? GROUP BY stufe');
      return orte.map(o => ({...o, stimmen: Object.fromEntries(stimmen.all(o.schluessel).map(r => [r.stufe, Number(r.n)]))}));
    },
    async schliessen() { db.close(); },
  };
}
