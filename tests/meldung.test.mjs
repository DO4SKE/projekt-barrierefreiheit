import {test} from 'node:test';
import assert from 'node:assert/strict';
import {melderKennzeichen, pixelZuKoordinate, naechsterOrt, MELDE_MIN_ZOOM} from '../app/public/meldung.mjs';
import {pointPosition} from '../app/public/map.mjs';

const speicher = () => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v)}; };

test('Melde-Kennzeichen ist zufällig, bleibt je Browser gleich und erfüllt das Format', () => {
 const s = speicher();
 const a = melderKennzeichen(s), b = melderKennzeichen(s);
 assert.equal(a, b);
 assert.match(a, /^[A-Za-z0-9_-]{22,64}$/);
 assert.notEqual(melderKennzeichen(speicher()), a);
});

test('gesperrter Speicher ergibt kein Kennzeichen statt eines Absturzes', () => {
 assert.equal(melderKennzeichen({getItem() { throw new Error('gesperrt'); }, setItem() { throw new Error('gesperrt'); }}), null);
});

test('Pixel werden in Koordinaten zurückgerechnet und liegen wieder am gleichen Pixel', () => {
 const center = {lat: 49.2, lon: 7.0}, z = 18, w = 800, h = 600;
 const c = pixelZuKoordinate(center, z, 400, 300, w, h);
 assert.ok(Math.abs(c.lat - 49.2) < 1e-9 && Math.abs(c.lon - 7.0) < 1e-9, 'Mitte bleibt Mitte');
 const rechts = pixelZuKoordinate(center, z, 500, 300, w, h);
 const p = pointPosition(rechts.lat, rechts.lon, center, z, w, h);
 assert.ok(Math.abs(p.left - 500) < 1e-6 && Math.abs(p.top - 300) < 1e-6);
});

test('Treffer nur innerhalb der Trefferweite, sonst neuer Ort', () => {
 const center = {lat: 49.2, lon: 7.0}, z = 18, w = 800, h = 600;
 const nahe = {type: 'node', id: 1, lat: 49.2, lon: 7.0};
 const weit = {type: 'node', id: 2, lat: 49.3, lon: 7.3};
 assert.equal(naechsterOrt([weit, nahe], {x: 402, y: 301}, center, z, w, h, pointPosition), nahe);
 assert.equal(naechsterOrt([weit], {x: 400, y: 300}, center, z, w, h, pointPosition), null);
});

test('Meldung ab Zoomstufe 17 (Hausnummern sichtbar)', () => {
 assert.equal(MELDE_MIN_ZOOM, 17);
});
