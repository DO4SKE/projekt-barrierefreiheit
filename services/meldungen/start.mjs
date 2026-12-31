// Start als lokale Home-Assistant-App: Optionen lesen, Daten unter /data, SQLite.
import {readFileSync, writeFileSync, mkdirSync, chownSync, existsSync, readdirSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
import {join} from 'node:path';
import {createApp} from './server.mjs';
import {oeffneSqlite} from './speicher/sqlite.mjs';

const daten = process.env.DATEN_DIR || '/data';
const optionen = JSON.parse(readFileSync(join(daten, 'options.json'), 'utf8'));
const passwort = String(optionen.admin_passwort || '');
if (!/^[\x21-\x7e]{10,}$/.test(passwort)) {
  console.error('Bitte unter "Konfiguration" ein admin_passwort mit mindestens 10 Zeichen eintragen (ohne Leerzeichen und Umlaute).');
  process.exit(1);
}
const ordner = join(daten, 'db');
mkdirSync(ordner, {recursive: true});
const pepperDatei = join(ordner, 'pepper');
if (!existsSync(pepperDatei)) writeFileSync(pepperDatei, randomBytes(32).toString('hex'), {mode: 0o600});
// Nicht als root weiterlaufen.
if (process.getuid?.() === 0) {
  for (const pfad of [ordner, ...readdirSync(ordner).map(n => join(ordner, n))]) chownSync(pfad, 65534, 65534);
  process.setgid(65534);
  process.setuid(65534);
}
const speicher = oeffneSqlite(join(ordner, 'meldungen.sqlite'));
const app = createApp({speicher, pepper: readFileSync(pepperDatei, 'utf8'), adminToken: passwort,
  origin: String(optionen.karten_adresse || '').replace(/\/+$/, ''), gleicherHost: true});
app.listen(Number(process.env.PORT || 8100), '0.0.0.0', () => console.log('Meldedienst gestartet.'));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => { app.close(() => process.exit(0)); app.closeAllConnections(); });
