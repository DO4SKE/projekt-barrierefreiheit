// Meldedienst: nimmt Nutzerangaben entgegen und liefert freigegebene Angaben aus.
// Konfiguration nur über Umgebungsvariablen, keine Geheimnisse im Code.
import http from 'node:http';
import {createHash, timingSafeEqual} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {bewerte} from './lib/regeln.mjs';
import {pruefeMeldung, pruefeHindernis, pruefeBox, HINDERNIS_WERTE} from './lib/validierung.mjs';
import {readFileSync} from 'node:fs';

const SEITEN = {
  '/admin': ['admin.html', 'text/html; charset=utf-8'],
  '/admin.js': ['admin.js', 'text/javascript; charset=utf-8'],
};

const MAX_BODY = 4096;
const LIMITS = {token: {max: 20, fenster: 3600_000}, ip: {max: 60, fenster: 3600_000}};
const TAG_MS = 86400_000;

// Zähler je Schlüssel im Arbeitsspeicher; IP-Adressen werden nirgends gespeichert.
export function bucket(map, key, {max, fenster}, now = Date.now()) {
  const eintrag = map.get(key);
  if (!eintrag || now - eintrag.start > fenster) { map.set(key, {start: now, count: 1}); return true; }
  if (eintrag.count >= max) return false;
  eintrag.count += 1;
  return true;
}

export function melderHash(token, pepper) {
  return createHash('sha256').update(pepper + ':' + token).digest('hex');
}

export function istAdmin(header, adminToken) {
  if (!adminToken || typeof header !== 'string' || !header.startsWith('Bearer ')) return false;
  const a = Buffer.from(header.slice(7)), b = Buffer.from(adminToken);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Welche Adresse der Karte darf den Dienst aus dem Browser nutzen (CORS)? Entweder die eingetragene Adresse
// oder, mit gleicherHost, eine Karte auf demselben Rechner (gleicher Name bzw. gleiche IP, anderer Port).
export function herkunft(req, origin, gleicherHost) {
  const von = req.headers.origin;
  if (origin && (!von || von === origin)) return origin;
  if (!gleicherHost || !von) return '';
  try { return new URL(von).hostname === new URL('http://' + req.headers.host).hostname ? von : ''; } catch { return ''; }
}

export function createApp({speicher, pepper, adminToken, origin, gleicherHost = false, trustProxy = false, now = () => Date.now()}) {
  const tokenZaehler = new Map(), ipZaehler = new Map();

  async function meldungSpeichern(m) {
    const jetzt = now();
    await speicher.transaktion(async tx => {
      await tx.anlegen({...m, jetzt});
      await tx.meldungSpeichern({schluessel: m.schluessel, melderHash: m.melderHash, stufe: m.stufe, jetzt});
      const aktuell = await tx.ortLesen(m.schluessel);
      // Admin-Entscheidungen, Ablehnungen und bereits freigegebene Orte bleiben unangetastet.
      if (aktuell && aktuell.quelle !== 'admin' && aktuell.status === 'offen') {
        const alle = await tx.meldungenFuer(m.schluessel);
        const neu = bewerte(alle.map(r => ({melder: r.melder, stufe: r.stufe, alter_tage: (jetzt - Number(r.erstellt_ms)) / TAG_MS})));
        await tx.ortSetzen(m.schluessel, {...neu, jetzt});
      }
      if (m.name) await tx.ortNameSetzen(m.schluessel, m.name);
    });
  }

  async function hindernisSpeichern(m) {
    const jetzt = now();
    await speicher.transaktion(async tx => {
      await tx.hindernisMelden({...m, jetzt});
      const aktuell = await tx.hindernisLesen(m.schluessel);
      if (aktuell && aktuell.quelle !== 'admin' && aktuell.status === 'offen') {
        const alle = await tx.hindernisStimmen(m.schluessel);
        const neu = bewerte(alle.map(r => ({melder: r.melder, stufe: r.stufe, alter_tage: (jetzt - Number(r.erstellt_ms)) / TAG_MS})), HINDERNIS_WERTE);
        await tx.hindernisSetzen(m.schluessel, {...neu, jetzt});
      }
    });
  }

  function json(res, status, body) {
    res.writeHead(status, {'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
    res.end(JSON.stringify(body));
  }

  function lesen(req) {
    return new Promise((resolve, reject) => {
      let groesse = 0; const teile = [];
      req.on('data', c => { groesse += c.length; if (groesse > MAX_BODY) { reject(new Error('zu groß')); req.destroy(); } else teile.push(c); });
      req.on('end', () => resolve(Buffer.concat(teile).toString('utf8')));
      req.on('error', reject);
    });
  }

  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const von = herkunft(req, origin, gleicherHost);
    const cors = von ? {'Access-Control-Allow-Origin': von, 'Vary': 'Origin', 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type, Authorization'} : {};
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    for (const [k, v] of Object.entries(cors)) res.setHeader(k, v);
    try {
      if (req.method === 'GET' && url.pathname === '/api/orte') {
        const box = pruefeBox(url.searchParams);
        if (box.fehler) return json(res, 400, {fehler: box.fehler});
        return json(res, 200, {orte: await speicher.freigegebeneOrte(box.wert)});
      }
      if (req.method === 'GET' && url.pathname === '/api/hindernisse') {
        const box = pruefeBox(url.searchParams);
        if (box.fehler) return json(res, 400, {fehler: box.fehler});
        return json(res, 200, {hindernisse: await speicher.freigegebeneHindernisse(box.wert)});
      }
      if (req.method === 'GET' && Object.hasOwn(SEITEN, url.pathname)) {
        const [datei, typ] = SEITEN[url.pathname];
        res.writeHead(200, {'Content-Type': typ, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; form-action 'none'"});
        return res.end(readFileSync(new URL('./admin/' + datei, import.meta.url)));
      }
      if (req.method === 'POST' && (url.pathname === '/api/meldungen' || url.pathname === '/api/hindernisse')) {
        const hindernis = url.pathname === '/api/hindernisse';
        const ip = trustProxy ? (req.headers['x-forwarded-for'] || '').split(',')[0].trim() : req.socket.remoteAddress;
        let body;
        try { body = JSON.parse(await lesen(req)); } catch { return json(res, 400, {fehler: 'Ungültige Anfrage.'}); }
        const geprueft = (hindernis ? pruefeHindernis : pruefeMeldung)(body);
        if (geprueft.fehler) return json(res, 400, {fehler: geprueft.fehler});
        const m = geprueft.wert;
        if (!bucket(tokenZaehler, m.token, LIMITS.token, now()) || !bucket(ipZaehler, ip, LIMITS.ip, now())) {
          return json(res, 429, {fehler: 'Zu viele Meldungen. Bitte später erneut versuchen.'});
        }
        await (hindernis ? hindernisSpeichern : meldungSpeichern)({...m, melderHash: melderHash(m.token, pepper)});
        return json(res, 201, {ok: true, hinweis: 'Danke. Ihre Angabe wird geprüft, sobald genug Angaben vorliegen.'});
      }
      if (url.pathname.startsWith('/admin/')) {
        if (!istAdmin(req.headers.authorization, adminToken)) return json(res, 401, {fehler: 'Nicht berechtigt.'});
        if (req.method === 'GET' && url.pathname === '/admin/offen') {
          return json(res, 200, {orte: await speicher.offeneOrte()});
        }
        if (req.method === 'GET' && url.pathname === '/admin/hindernisse') {
          return json(res, 200, {hindernisse: await speicher.verwaltungHindernisse()});
        }
        const h = url.pathname.match(/^\/admin\/hindernisse\/([^/]+)$/);
        if (req.method === 'POST' && h) {
          let body;
          try { body = JSON.parse(await lesen(req)); } catch { return json(res, 400, {fehler: 'Ungültige Anfrage.'}); }
          const schluessel = decodeURIComponent(h[1]);
          const eintrag = await speicher.hindernisLesen(schluessel);
          if (!eintrag) return json(res, 404, {fehler: 'Hindernis unbekannt.'});
          const jetzt = now();
          if (body.aktion === 'freigeben' && HINDERNIS_WERTE.includes(body.angabe)) {
            await speicher.hindernisSetzen(schluessel, {status: 'freigegeben', stufe: body.angabe, quelle: 'admin', jetzt});
            return json(res, 200, {ok: true});
          }
          if (body.aktion === 'ablehnen') {
            await speicher.hindernisSetzen(schluessel, {status: 'abgelehnt', stufe: null, quelle: 'admin', jetzt});
            return json(res, 200, {ok: true});
          }
          return json(res, 400, {fehler: 'Unbekannte Aktion.'});
        }
        const m = url.pathname.match(/^\/admin\/orte\/([^/]+)$/);
        if (req.method === 'POST' && m) {
          let body;
          try { body = JSON.parse(await lesen(req)); } catch { return json(res, 400, {fehler: 'Ungültige Anfrage.'}); }
          const schluessel = decodeURIComponent(m[1]);
          if (!(await speicher.ortLesen(schluessel))) return json(res, 404, {fehler: 'Ort unbekannt.'});
          const jetzt = now();
          if (body.aktion === 'freigeben' && ['yes', 'limited', 'no'].includes(body.stufe)) {
            await speicher.ortSetzen(schluessel, {status: 'freigegeben', stufe: body.stufe, quelle: 'admin', jetzt});
            return json(res, 200, {ok: true});
          }
          if (body.aktion === 'ablehnen') {
            await speicher.ortSetzen(schluessel, {status: 'abgelehnt', stufe: null, quelle: 'admin', jetzt});
            return json(res, 200, {ok: true});
          }
          return json(res, 400, {fehler: 'Unbekannte Aktion.'});
        }
      }
      return json(res, 404, {fehler: 'Nicht gefunden.'});
    } catch (e) {
      console.error('Fehler:', e.message);
      return json(res, 500, {fehler: 'Interner Fehler.'});
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const env = process.env;
  for (const name of ['MELDE_PEPPER', 'ADMIN_TOKEN']) {
    if (!env[name]) { console.error(`${name} fehlt.`); process.exit(1); }
  }
  if (env.ADMIN_TOKEN.length < 32 || env.MELDE_PEPPER.length < 32) {
    console.error('ADMIN_TOKEN und MELDE_PEPPER brauchen mindestens 32 Zeichen.'); process.exit(1);
  }
  const typ = env.DB_TYP || 'postgres';
  let speicher;
  if (typ === 'sqlite') {
    const {oeffneSqlite} = await import('./speicher/sqlite.mjs');
    speicher = oeffneSqlite(env.DB_PFAD || './meldungen-test.sqlite');
  } else if (typ === 'postgres') {
    if (!env.DATABASE_URL) { console.error('DATABASE_URL fehlt.'); process.exit(1); }
    const {oeffnePostgres} = await import('./speicher/postgres.mjs');
    speicher = await oeffnePostgres(env.DATABASE_URL);
  } else {
    console.error('DB_TYP muss postgres oder sqlite sein.'); process.exit(1);
  }
  const app = createApp({speicher, pepper: env.MELDE_PEPPER, adminToken: env.ADMIN_TOKEN, origin: env.SITE_ORIGIN || '', trustProxy: env.TRUST_PROXY === '1'});
  app.listen(Number(env.PORT || 8100), env.HOST || '127.0.0.1', () => console.log('Meldedienst gestartet.'));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { app.close(() => process.exit(0)); });
}
