import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bucket, melderHash, istAdmin} from '../server.mjs';

test('Zähler begrenzen Meldungen je Fenster', () => {
 const map = new Map();
 const grenze = {max: 2, fenster: 1000};
 assert.equal(bucket(map, 'x', grenze, 0), true);
 assert.equal(bucket(map, 'x', grenze, 1), true);
 assert.equal(bucket(map, 'x', grenze, 2), false);
 assert.equal(bucket(map, 'x', grenze, 1500), true, 'neues Fenster');
});

test('Melder-Kennzeichen wird nur als Hash mit Geheimwert gespeichert', () => {
 const h = melderHash('abcdefghijklmnopqrstuv_-', 'geheim-geheim-geheim-geheim-1234');
 assert.match(h, /^[0-9a-f]{64}$/);
 assert.ok(!h.includes('abcdefghijklmnop'));
 assert.notEqual(h, melderHash('abcdefghijklmnopqrstuv_-', 'anderes-geheimnis-anderes-12345'));
});

test('Admin-Anmeldung braucht den exakten Token', () => {
 const token = 'a'.repeat(40);
 assert.equal(istAdmin('Bearer ' + token, token), true);
 assert.equal(istAdmin('Bearer ' + 'b'.repeat(40), token), false);
 assert.equal(istAdmin('Bearer kurz', token), false);
 assert.equal(istAdmin(undefined, token), false);
 assert.equal(istAdmin('Bearer ' + token, ''), false, 'ohne konfigurierten Token nie');
});

test('Datenbank (SQLite): Freigabe nach drei Meldern, Admin-Vorrang, Ablehnung bleibt', async () => {
 const {oeffneSqlite} = await import('../speicher/sqlite.mjs');
 const {createApp} = await import('../server.mjs');
 const {tmpdir} = await import('node:os');
 const {join} = await import('node:path');
 const {rmSync} = await import('node:fs');
 const pfad = join(tmpdir(), 'meldung-test-' + process.pid + '-' + Date.now() + '.sqlite');
 const speicher = oeffneSqlite(pfad);
 const app = createApp({speicher, pepper: 'p'.repeat(40), adminToken: 'a'.repeat(40), origin: ''});
 await new Promise(r => app.listen(0, '127.0.0.1', r));
 const base = 'http://127.0.0.1:' + app.address().port;
 const tok = i => 'token' + String(i).padStart(2, '0') + 'abcdefghijklmnopq';
 const senden = (i, stufe) => fetch(base + '/api/meldungen', {method: 'POST', headers: {'Content-Type': 'application/json'},
   body: JSON.stringify({token: tok(i), stufe, lat: 49.2, lon: 7.0, art: 'osm', objekt_typ: 'node', objekt_id: 4242})});
 const liste = async () => (await (await fetch(base + '/api/orte?sued=49.1&nord=49.3&west=6.9&ost=7.1')).json()).orte;
 const admin = {'Content-Type': 'application/json', Authorization: 'Bearer ' + 'a'.repeat(40)};
 try {
  assert.equal((await senden(1, 'yes')).status, 201);
  assert.equal((await senden(2, 'yes')).status, 201);
  assert.equal((await liste()).length, 0, 'zwei Melder reichen nicht');
  assert.equal((await senden(3, 'yes')).status, 201);
  const freigegeben = await liste();
  assert.equal(freigegeben.length, 1);
  assert.equal(freigegeben[0].stufe, 'yes');
  assert.equal(freigegeben[0].anzahl, 3);
  // Gleicher Melder darf die Angabe ändern, zählt aber nicht doppelt.
  assert.equal((await senden(1, 'no')).status, 201);
  assert.equal((await (await fetch(base + '/admin/offen', {headers: admin})).json()).orte.length, 0);
  // Admin lehnt ab: danach bleibt der Ort verborgen, auch bei neuen Meldungen.
  const ablehnen = await fetch(base + '/admin/orte/' + encodeURIComponent('osm:node:4242'), {method: 'POST', headers: admin, body: JSON.stringify({aktion: 'ablehnen'})});
  assert.equal(ablehnen.status, 200);
  for (let i = 4; i <= 6; i++) await senden(i, 'no');
  assert.equal((await liste()).length, 0, 'abgelehnte Orte bleiben verborgen');
  assert.equal((await fetch(base + '/admin/offen')).status, 401);
  assert.equal((await fetch(base + '/admin/orte/' + encodeURIComponent('osm:node:999'), {method: 'POST', headers: admin, body: JSON.stringify({aktion: 'freigeben', stufe: 'yes'})})).status, 404);
 } finally {
  await new Promise(r => app.close(r));
  await speicher.schliessen();
  rmSync(pfad, {force: true});
 }
});
