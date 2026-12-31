import {test} from 'node:test';
import assert from 'node:assert/strict';
import {herkunft} from '../server.mjs';

test('CORS: Karte auf demselben Rechner oder eingetragene Adresse, sonst nichts', () => {
  const req = o => ({headers: {origin: o, host: '192.168.1.5:8100'}});
  assert.equal(herkunft(req('http://192.168.1.5:8123'), '', true), 'http://192.168.1.5:8123');
  assert.equal(herkunft(req('https://fremd.example'), '', true), '');
  assert.equal(herkunft(req('https://karte.example'), 'https://karte.example', true), 'https://karte.example');
});
