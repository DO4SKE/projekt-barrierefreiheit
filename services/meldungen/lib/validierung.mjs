// Eingabeprüfung für Meldungen. Nur was hier steht, wird gespeichert.
import {STUFEN} from './regeln.mjs';

export const GRENZEN = {sued: 47.2, nord: 55.1, west: 5.8, ost: 15.1}; // Deutschland, grob
const TOKEN = /^[A-Za-z0-9_-]{22,64}$/;
const OBJEKT_TYPEN = ['node', 'way', 'relation'];

function zahl(wert) {
  return typeof wert === 'number' && Number.isFinite(wert) ? wert : null;
}

export function pruefeMeldung(body) {
  if (!body || typeof body !== 'object') return {fehler: 'Ungültige Eingabe.'};
  if (typeof body.token !== 'string' || !TOKEN.test(body.token)) return {fehler: 'Ungültiges Melde-Kennzeichen.'};
  if (!STUFEN.includes(body.stufe)) return {fehler: 'Unbekannte Angabe.'};
  const lat = zahl(body.lat), lon = zahl(body.lon);
  if (lat === null || lon === null) return {fehler: 'Ort fehlt.'};
  if (lat < GRENZEN.sued || lat > GRENZEN.nord || lon < GRENZEN.west || lon > GRENZEN.ost) {
    return {fehler: 'Der Ort liegt außerhalb des erlaubten Gebiets.'};
  }
  let name = null;
  if (body.name !== undefined && body.name !== null) {
    if (typeof body.name !== 'string' || body.name.length > 80) return {fehler: 'Name ist zu lang.'};
    name = body.name.replace(/[\u0000-\u001f\u007f]/g, '').trim() || null;
  }
  let art, objektTyp = null, objektId = null, schluessel;
  if (body.art === 'osm') {
    if (!OBJEKT_TYPEN.includes(body.objekt_typ)) return {fehler: 'Unbekannter Objekttyp.'};
    if (!Number.isSafeInteger(body.objekt_id) || body.objekt_id < 1) return {fehler: 'Ungültige Objekt-ID.'};
    art = 'osm'; objektTyp = body.objekt_typ; objektId = body.objekt_id;
    schluessel = `osm:${objektTyp}:${objektId}`;
  } else if (body.art === 'neu') {
    art = 'neu';
    schluessel = `neu:${lat.toFixed(4)}:${lon.toFixed(4)}`;
  } else {
    return {fehler: 'Unbekannte Art der Meldung.'};
  }
  return {wert: {token: body.token, stufe: body.stufe, lat: Number(lat.toFixed(6)), lon: Number(lon.toFixed(6)), art, objektTyp, objektId, name, schluessel}};
}

export function pruefeBox(query) {
  const sued = zahl(Number(query.get('sued'))), nord = zahl(Number(query.get('nord')));
  const west = zahl(Number(query.get('west'))), ost = zahl(Number(query.get('ost')));
  if ([sued, nord, west, ost].some(v => v === null)) return {fehler: 'Ausschnitt fehlt.'};
  if (nord <= sued || ost <= west || nord - sued > 0.2 || ost - west > 0.3) return {fehler: 'Ausschnitt ist zu groß.'};
  return {wert: {sued, nord, west, ost}};
}

export const HINDERNIS_TYPEN = ['kerb_high', 'steps_no_ramp', 'barrier', 'construction', 'elevator_broken'];
export const HINDERNIS_WERTE = ['da', 'weg', 'defekt'];

// Hindernis-Meldung: neues Hindernis (feste Art) oder Angabe zu einem vorhandenen aus OpenStreetMap. Kein Freitext.
export function pruefeHindernis(body) {
  if (!body || typeof body !== 'object') return {fehler: 'Ungültige Eingabe.'};
  // Token, Lage und Objekt werden wie bei Ortsmeldungen geprüft.
  const basis = pruefeMeldung({token: body.token, stufe: STUFEN[0], lat: body.lat, lon: body.lon, art: body.art, objekt_typ: body.objekt_typ, objekt_id: body.objekt_id});
  if (basis.fehler) return basis;
  const {token, lat, lon, art, objektTyp, objektId} = basis.wert;
  if (art === 'neu') {
    if (!HINDERNIS_TYPEN.includes(body.typ)) return {fehler: 'Unbekannte Art des Hindernisses.'};
    // „weg“ nimmt eine vorhandene Nutzermeldung zurück.
    if (body.angabe !== undefined && !['da', 'weg'].includes(body.angabe)) return {fehler: 'Unbekannte Angabe.'};
    return {wert: {token, lat, lon, art, objektTyp, objektId, typ: body.typ, angabe: body.angabe ?? 'da', schluessel: `neu:${body.typ}:${lat.toFixed(4)}:${lon.toFixed(4)}`}};
  }
  if (!HINDERNIS_WERTE.includes(body.angabe)) return {fehler: 'Unbekannte Angabe.'};
  return {wert: {token, lat, lon, art, objektTyp, objektId, typ: null, angabe: body.angabe, schluessel: basis.wert.schluessel}};
}
