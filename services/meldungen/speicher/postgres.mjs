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
  });
  return {
    ...tx(pool),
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
