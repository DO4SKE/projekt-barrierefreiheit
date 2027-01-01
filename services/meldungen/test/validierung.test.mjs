import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pruefeMeldung, pruefeBox} from '../lib/validierung.mjs';

const token = 'abcdefghijklmnopqrstuv_-';
const gut = {token, stufe: 'yes', lat: 49.2, lon: 7.0, art: 'osm', objekt_typ: 'node', objekt_id: 123};

test('gültige OSM-Meldung wird übernommen', () => {
 const r = pruefeMeldung(gut);
 assert.ok(r.wert);
 assert.equal(r.wert.schluessel, 'osm:node:123');
});

test('neuer Ort wird auf 4 Nachkommastellen zusammengefasst', () => {
 const r = pruefeMeldung({...gut, art: 'neu', objekt_typ: undefined, objekt_id: undefined, lat: 49.123456, lon: 7.654321});
 assert.equal(r.wert.schluessel, 'neu:49.1235:7.6543');
});

test('ungültige Eingaben werden abgelehnt', () => {
 assert.ok(pruefeMeldung({...gut, token: 'kurz'}).fehler);
 assert.ok(pruefeMeldung({...gut, stufe: 'vielleicht'}).fehler);
 assert.ok(pruefeMeldung({...gut, lat: 'x'}).fehler);
 assert.ok(pruefeMeldung({...gut, lat: 10, lon: 10}).fehler, 'außerhalb Deutschlands');
 assert.ok(pruefeMeldung({...gut, objekt_typ: 'user'}).fehler);
 assert.ok(pruefeMeldung({...gut, objekt_id: 1.5}).fehler);
 assert.ok(pruefeMeldung({...gut, art: 'x'}).fehler);
 assert.ok(pruefeMeldung(null).fehler);
});

test('Name wird gekürzt und von Steuerzeichen befreit', () => {
 const r = pruefeMeldung({...gut, name: ' Rathaus\u0000 '});
 assert.equal(r.wert.name, 'Rathaus');
 assert.ok(pruefeMeldung({...gut, name: 'x'.repeat(81)}).fehler);
});

test('Ausschnitt wird begrenzt', () => {
 const q = (o) => new URLSearchParams(o);
 assert.ok(pruefeBox(q({sued: '49.2', nord: '49.25', west: '6.9', ost: '7.0'})).wert);
 assert.ok(pruefeBox(q({sued: '40', nord: '50', west: '6', ost: '7'})).fehler, 'zu groß');
 assert.ok(pruefeBox(q({sued: '49.3', nord: '49.2', west: '6', ost: '7'})).fehler, 'verdreht');
 assert.ok(pruefeBox(q({sued: 'x', nord: '49', west: '6', ost: '7'})).fehler);
});
