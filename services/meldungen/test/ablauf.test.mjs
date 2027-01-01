import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createApp} from '../server.mjs';
import {oeffneSqlite} from '../speicher/sqlite.mjs';

const TAG = 86400_000, STUNDE = 3600_000, ADMIN = 'a'.repeat(40);
async function mit(fn) {
 const ordner = mkdtempSync(join(tmpdir(), 'ablauf-')), speicher = oeffneSqlite(join(ordner, 't.sqlite'));
 const s = {zeit: Date.UTC(2027, 0, 1, 4, 10)};
 const app = createApp({speicher, pepper: 'p'.repeat(40), adminToken: ADMIN, origin: '', now: () => s.zeit});
 await new Promise(r => app.listen(0, '127.0.0.1', r));
 const base = 'http://127.0.0.1:' + app.address().port, kopf = {Authorization: 'Bearer ' + ADMIN};
 s.sende = async (n, body) => { s.zeit += 1000; return (await fetch(base + '/api/hindernisse', {method: 'POST', body: JSON.stringify({token: String(n).padStart(24, 'x'), lat: 51.43, lon: 6.886, ...body})})).status; };
 s.osm = (n, angabe) => s.sende(n, {art: 'osm', objekt_typ: 'node', objekt_id: 5, angabe});
 s.neu = (n, typ, mehr = {}) => s.sende(n, {art: 'neu', typ, ...mehr});
 s.liste = async () => (await (await fetch(base + '/api/hindernisse?sued=51.4&nord=51.5&west=6.8&ost=6.9')).json()).hindernisse;
 s.admin = async () => (await (await fetch(base + '/admin/hindernisse', {headers: kopf})).json()).hindernisse;
 s.entscheide = async (k, body) => { s.zeit += 1000; return (await fetch(base + '/admin/hindernisse/' + encodeURIComponent(k), {method: 'POST', headers: kopf, body: JSON.stringify(body)})).status; };
 try { await fn(s); } finally { await new Promise(r => { app.close(r); app.closeAllConnections(); }); await speicher.schliessen(); rmSync(ordner, {recursive: true}); }
}

test('Aufzug defekt: sofort unbestätigt für 24 Stunden, ab drei Meldern 7 Tage', () => mit(async s => {
 assert.equal(await s.osm(1, 'defekt'), 201);
 let [h] = await s.liste();
 assert.equal(h.angabe, 'defekt'); assert.equal(h.bestaetigt, false); assert.equal(h.gemeldet, '2027-01-01T04:00:00.000Z', 'auf die Stunde gerundet');
 assert.ok(!JSON.stringify(h).includes('melder'), 'keine Melder-Kennzeichen nach außen');
 await s.osm(1, 'defekt'); await s.osm(1, 'defekt'); assert.equal((await s.liste())[0].bestaetigt, false, 'derselbe Melder zählt einmal');
 s.zeit += 25 * STUNDE; assert.equal((await s.liste()).length, 0);
 await s.osm(2, 'defekt'); await s.osm(3, 'defekt');
 assert.equal((await s.liste())[0].bestaetigt, true, 'drei Melder innerhalb von 7 Tagen');
 s.zeit += 6 * TAG; await s.osm(4, 'defekt'); s.zeit += 6 * TAG; assert.equal((await s.liste()).length, 1, 'Bestätigung startet die Frist neu');
 s.zeit += 2 * TAG; assert.equal((await s.liste()).length, 0);
 const [a] = await s.admin(); assert.equal(a.abgelaufen, true, 'ausgeblendet, nicht gelöscht'); assert.equal(a.aufzug, true);
 await s.osm(5, 'defekt'); assert.equal((await s.liste())[0].bestaetigt, false, 'nach Ablauf zählt es von vorn');
}));

test('„Läuft wieder“: unbestätigt sofort weg, bestätigt erst nach drei, nie grün', () => mit(async s => {
 await s.osm(1, 'defekt'); await s.osm(2, 'da'); assert.deepEqual(await s.liste(), []);
 for (const n of [1, 2, 3]) await s.osm(n, 'defekt');
 await s.osm(4, 'da'); let [h] = await s.liste(); assert.deepEqual([h.bestaetigt, h.widerspruch], [false, true]);
 await s.osm(5, 'da'); assert.equal((await s.liste()).length, 1);
 await s.osm(6, 'da'); assert.deepEqual(await s.liste(), []);
 await s.osm(7, 'defekt'); assert.equal((await s.liste())[0].bestaetigt, false, 'alte Stimmen leben nicht wieder auf');
}));

test('Widerspruch wird durch neue Bestätigung aufgehoben', () => mit(async s => {
 for (const n of [1, 2, 3]) await s.osm(n, 'defekt');
 await s.osm(4, 'da'); await s.osm(5, 'defekt');
 assert.deepEqual((await s.liste()).map(h => [h.bestaetigt, h.widerspruch]), [[true, false]]);
}));

test('Baustelle und Sperre: erst ab drei Meldern, 28 Tage; Bordstein ohne Ablauf', () => mit(async s => {
 for (const typ of ['construction', 'barrier', 'kerb_high']) { await s.neu(1, typ); await s.neu(2, typ); }
 assert.deepEqual(await s.liste(), []);
 for (const typ of ['construction', 'barrier', 'kerb_high']) await s.neu(3, typ);
 assert.equal((await s.liste()).length, 3);
 s.zeit += 29 * TAG; assert.deepEqual((await s.liste()).map(h => h.typ), ['kerb_high']);
 s.zeit += 400 * TAG; assert.equal((await s.liste()).length, 1);
 const {lat, lon} = (await s.liste())[0];
 for (const n of [4, 5, 6]) assert.equal(await s.neu(n, 'kerb_high', {lat, lon, angabe: 'weg'}), 201);
 assert.deepEqual(await s.liste(), []);
 assert.equal(await s.neu(7, 'kerb_high', {lat, lon, angabe: 'weg'}), 404);
 assert.equal(await s.neu(7, 'kerb_high', {angabe: 'defekt'}), 400);
}));

test('Meldungen derselben Art ganz in der Nähe zählen zusammen, weiter weg nicht', () => mit(async s => {
 await s.neu(1, 'construction'); await s.neu(2, 'construction', {lat: 51.43015}); await s.neu(3, 'construction', {lon: 6.8862});
 assert.equal((await s.liste()).length, 1);
 await s.neu(1, 'elevator_broken'); await s.neu(2, 'elevator_broken', {lat: 51.43015});
 assert.equal((await s.liste()).filter(h => h.typ === 'elevator_broken').length, 2, 'zwei Aufzüge 17 Meter auseinander');
}));

test('Admin: Freigabe, Erledigt ohne Sperre, Ablehnung sperrt Aufzüge nur 7 Tage', () => mit(async s => {
 const k = 'osm:node:5';
 await s.osm(1, 'defekt'); await s.entscheide(k, {aktion: 'freigeben', angabe: 'defekt'});
 assert.equal((await s.liste())[0].bestaetigt, true); s.zeit += 6 * TAG; assert.equal((await s.liste()).length, 1);
 await s.entscheide(k, {aktion: 'erledigt'}); assert.deepEqual(await s.liste(), []); assert.deepEqual(await s.admin(), []);
 await s.osm(2, 'defekt'); assert.equal((await s.liste()).length, 1);
 await s.entscheide(k, {aktion: 'ablehnen'}); await s.osm(3, 'defekt'); assert.deepEqual(await s.liste(), []);
 s.zeit += 8 * TAG; await s.osm(3, 'defekt'); assert.equal((await s.liste()).length, 1);
 await s.neu(1, 'kerb_high'); const b = (await s.admin()).find(h => h.typ === 'kerb_high');
 await s.entscheide(b.schluessel, {aktion: 'ablehnen'}); s.zeit += 400 * TAG;
 for (const n of [2, 3, 4]) await s.neu(n, 'kerb_high');
 assert.ok(!(await s.liste()).some(h => h.typ === 'kerb_high'), 'ohne Frist bleibt die Ablehnung');
}));

test('Andere Angaben zu OSM-Hindernissen bleiben wie bisher', () => mit(async s => {
 await s.osm(1, 'weg'); await s.osm(2, 'weg'); assert.deepEqual(await s.liste(), []);
 await s.osm(3, 'weg'); assert.deepEqual((await s.liste()).map(h => [h.angabe, h.bestaetigt]), [['weg', true]]);
 s.zeit += 400 * TAG; await s.osm(4, 'defekt'); assert.equal((await s.liste())[0].angabe, 'weg');
}));
