import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bewerte, AUTO_FREIGABE_ANZAHL, MELDUNG_GUELTIG_TAGE} from '../lib/regeln.mjs';

const m = (melder, stufe, alter = 1) => ({melder, stufe, alter_tage: alter});

test('drei verschiedene Melder mit gleicher Angabe geben automatisch frei', () => {
 assert.equal(AUTO_FREIGABE_ANZAHL, 3);
 const r = bewerte([m('a', 'yes'), m('b', 'yes'), m('c', 'yes')]);
 assert.deepEqual(r, {status: 'freigegeben', stufe: 'yes', quelle: 'auto'});
});

test('zwei Melder reichen nicht', () => {
 assert.equal(bewerte([m('a', 'no'), m('b', 'no')]).status, 'offen');
});

test('derselbe Melder zählt nur einmal', () => {
 assert.equal(bewerte([m('a', 'no'), m('a', 'no'), m('a', 'no')]).status, 'offen');
});

test('Widerspruch verhindert die automatische Freigabe', () => {
 const r = bewerte([m('a', 'yes'), m('b', 'yes'), m('c', 'yes'), m('d', 'no')]);
 assert.deepEqual(r, {status: 'offen', stufe: null, quelle: null});
});

test('alte Meldungen zählen nicht mehr', () => {
 const alt = MELDUNG_GUELTIG_TAGE + 1;
 assert.equal(bewerte([m('a', 'limited'), m('b', 'limited'), m('c', 'limited', alt)]).status, 'offen');
});

test('unbekannte Stufen werden ignoriert', () => {
 assert.equal(bewerte([m('a', 'toll'), m('b', 'toll'), m('c', 'toll')]).status, 'offen');
});

test('keine Meldungen ergeben offen', () => {
 assert.equal(bewerte([]).status, 'offen');
});
