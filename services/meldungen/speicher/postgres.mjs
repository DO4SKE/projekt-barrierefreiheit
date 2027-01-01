// Speicher auf PostgreSQL (Betrieb). Gleiche Methoden wie speicher/sqlite.mjs.
// NICHT GETESTET: in der Entwicklungsumgebung lief keine PostgreSQL-Instanz.
import {readFileSync} from 'node:fs';

export async function oeffnePostgres(url) {
  const {default: pg} = await import('pg');
  const pool = new pg.Pool({connectionString: url, max: 10});
  await pool.query(readFileSync(new URL('../schema/postgres.sql', import.meta.url), 'utf8'));
  return speicherVon(pool);
}

function speicherVon(pool) {
  // bigint kommt als Text an.
  const zahlen = o => ({...o, aktualisiert_ms: Number(o.aktualisiert_ms), objekt_id: o.objekt_id === null ? null : Number(o.objekt_id)});
  const q = (conn, text, values) => conn.query(text, values);
  const tx = conn => ({
    async anlegen(o) {
      await q(conn, `INSERT INTO orte (schluessel, art, objekt_typ, objekt_id, lat, lon, name, aktualisiert_ms)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (schluessel) DO NOTHING`,
        [o.schluessel, o.art, o.objektTyp, o.objektId, o.lat, o.lon, o.name, o.jetzt]);
    },
    async meldungSpeichern(m) {
      await q(conn, `INSERT INTO meldungen (ort_schluessel, melder_hash, stufe, erstellt_ms) VALUES ($1,$2,$3,$4)
        ON CONFLICT (ort_schluessel, melder_hash) DO UPDATE SET stufe = EXCLUDED.stufe, erstellt_ms = EXCLUDED.erstellt_ms`,
        [m.schluessel, m.melderHash, m.stufe, m.jetzt]);
    },
    async meldungenFuer(schluessel) {
      const r = await q(conn, 'SELECT melder_hash AS melder, stufe, erstellt_ms FROM meldungen WHERE ort_schluessel = $1', [schluessel]);
      return r.rows.map(x => ({...x, erstellt_ms: Number(x.erstellt_ms)}));
    },
    async ortLesen(schluessel) {
      const r = await q(conn, 'SELECT status, quelle FROM orte WHERE schluessel = $1 FOR UPDATE', [schluessel]);
      return r.rows[0] ?? null;
    },
    async ortSetzen(schluessel, {status, stufe, quelle, jetzt}) {
      await q(conn, 'UPDATE orte SET status = $2, stufe = $3, quelle = $4, aktualisiert_ms = $5 WHERE schluessel = $1',
        [schluessel, status, stufe, quelle, jetzt]);
    },
    async ortNameSetzen(schluessel, name) {
      await q(conn, 'UPDATE orte SET name = COALESCE(name, $2) WHERE schluessel = $1', [schluessel, name]);
    },
    async hindernisMelden(m) {
      await q(conn, `INSERT INTO hindernisse (schluessel, art, objekt_typ, objekt_id, lat, lon, typ, aktualisiert_ms) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
        ON CONFLICT (schluessel) DO NOTHING`, [m.schluessel, m.art, m.objektTyp, m.objektId, m.lat, m.lon, m.typ, m.jetzt]);
      await q(conn, `INSERT INTO hindernis_meldungen (ort_schluessel, melder_hash, angabe, erstellt_ms) VALUES ($1,$2,$3,$4)
        ON CONFLICT (ort_schluessel, melder_hash) DO UPDATE SET angabe = EXCLUDED.angabe, erstellt_ms = EXCLUDED.erstellt_ms`,
        [m.schluessel, m.melderHash, m.angabe, m.jetzt]);
    },
    async hindernisStimmen(schluessel) {
      const r = await q(conn, 'SELECT melder_hash AS melder, angabe AS stufe, erstellt_ms FROM hindernis_meldungen WHERE ort_schluessel = $1', [schluessel]);
      return r.rows.map(x => ({...x, erstellt_ms: Number(x.erstellt_ms)}));
    },
    async hindernisStimmenLoeschen(schluessel) {
      await q(conn, 'DELETE FROM hindernis_meldungen WHERE ort_schluessel = $1', [schluessel]);
    },
    async hindernisLesen(schluessel) {
      const r = await q(conn, 'SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, typ, angabe, status, aktualisiert_ms, quelle FROM hindernisse WHERE schluessel = $1 FOR UPDATE', [schluessel]);
      return r.rows[0] ? zahlen(r.rows[0]) : null;
    },
    async hindernisSetzen(schluessel, {status, stufe, quelle, jetzt}) {
      await q(conn, 'UPDATE hindernisse SET status = $2, angabe = $3, quelle = $4, aktualisiert_ms = $5 WHERE schluessel = $1',
        [schluessel, status, stufe, quelle, jetzt]);
    },
  });
  async function mitStimmen(r) {
    const liste = r.rows.map(o => ({...zahlen(o), stimmen: []})), nach = new Map(liste.map(o => [o.schluessel, o]));
    const s = await q(pool, 'SELECT ort_schluessel, melder_hash AS melder, angabe AS stufe, erstellt_ms FROM hindernis_meldungen WHERE ort_schluessel = ANY($1)', [[...nach.keys()]]);
    for (const {ort_schluessel, ...x} of s.rows) nach.get(ort_schluessel).stimmen.push({...x, erstellt_ms: Number(x.erstellt_ms)});
    return liste;
  }
  return {
    ...tx(pool),
    // Einträge im Bereich samt Stimmen; was davon sichtbar ist, entscheidet lib/regeln.mjs.
    async hindernisseImBereich({sued, nord, west, ost}) {
      return mitStimmen(await q(pool, `SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, typ, angabe, status, aktualisiert_ms FROM hindernisse WHERE status <> 'abgelehnt' AND lat BETWEEN $1 AND $2 AND lon BETWEEN $3 AND $4
        ORDER BY aktualisiert_ms DESC LIMIT 2000`, [sued, nord, west, ost]));
    },
    async verwaltungHindernisse() {
      return mitStimmen(await q(pool, `SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, typ, angabe, status, aktualisiert_ms FROM hindernisse WHERE status <> 'abgelehnt' ORDER BY status DESC, aktualisiert_ms DESC LIMIT 500`));
    },
    async transaktion(fn) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const r = await fn(tx(client));
        await client.query('COMMIT');
        return r;
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    },
    async freigegebeneOrte({sued, nord, west, ost}) {
      const r = await q(pool, `SELECT o.schluessel, o.art, o.objekt_typ, o.objekt_id, o.lat, o.lon, o.name, o.stufe,
          (SELECT count(*) FROM meldungen m WHERE m.ort_schluessel = o.schluessel) AS anzahl
        FROM orte o WHERE o.status = 'freigegeben' AND o.lat BETWEEN $1 AND $2 AND o.lon BETWEEN $3 AND $4
        ORDER BY o.aktualisiert_ms DESC LIMIT 300`, [sued, nord, west, ost]);
      return r.rows.map(x => ({...x, anzahl: Number(x.anzahl)}));
    },
    async offeneOrte() {
      const r = await q(pool, `SELECT schluessel, art, objekt_typ, objekt_id, lat, lon, name, stufe, status
        FROM orte WHERE status = 'offen' ORDER BY aktualisiert_ms DESC LIMIT 200`);
      const orte = [];
      for (const o of r.rows) {
        const s = await q(pool, 'SELECT stufe, count(*) AS n FROM meldungen WHERE ort_schluessel = $1 GROUP BY stufe', [o.schluessel]);
        orte.push({...o, stimmen: Object.fromEntries(s.rows.map(x => [x.stufe, Number(x.n)]))});
      }
      return orte;
    },
    async schliessen() { await pool.end(); },
  };
}
