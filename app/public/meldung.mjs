// Nutzermeldungen: Angabe zu einem Ort per Doppelklick (Browser) oder „Mein Standort“ (Smartphone).
// Ohne konfigurierte Melde-URL (settings.meldeUrl) lässt sich das Fenster ansehen, Senden ist gesperrt.
import {project, unproject} from './map.mjs';

// Ab dieser Stufe sind Hausnummern sichtbar.
export const MELDE_MIN_ZOOM = 17;
const TREFFER_PX = 24;

// Ein zufälliges Kennzeichen je Browser; der Server speichert nur einen Hash davon.
export function melderKennzeichen(storage) {
  try {
    let k = storage.getItem('melde-kennzeichen');
    if (!k || !/^[A-Za-z0-9_-]{22,64}$/.test(k)) {
      const bytes = crypto.getRandomValues(new Uint8Array(18));
      k = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      storage.setItem('melde-kennzeichen', k);
    }
    return k;
  } catch {
    return null; // Speicher gesperrt: Meldung ist dann nicht möglich
  }
}

// Pixel innerhalb der Kartenfläche in Koordinaten umrechnen.
export function pixelZuKoordinate(center, z, x, y, breite, hoehe) {
  const p = project(center.lat, center.lon, z);
  return unproject(p.x + (x - breite / 2), p.y + (y - hoehe / 2), z);
}

// Nächster bekannter Ort innerhalb der Trefferweite, sonst null (dann ist es ein neuer Ort).
export function naechsterOrt(items, pos, center, z, breite, hoehe, pixelFn) {
  let best = null, dist = TREFFER_PX;
  for (const it of items) {
    const p = pixelFn(it.lat, it.lon, center, z, breite, hoehe);
    const d = Math.hypot(p.left - pos.x, p.top - pos.y);
    if (d <= dist) { dist = d; best = it; }
  }
  return best;
}

// Sendet eine Meldung. Ergebnis: {ok, text}; text ist die Rückmeldung für den Nutzer.
export async function sendeMeldung({meldeUrl, storage, t, pfad, body}) {
  const token = melderKennzeichen(storage);
  if (!token) return {ok: false, text: t.meldeSpeicher};
  try {
    const r = await fetch(meldeUrl + pfad, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({token, ...body})});
    const antwort = await r.json().catch(() => ({}));
    if (r.status === 201) return {ok: true, text: t.meldeDank};
    return {ok: false, weg: r.status === 404, text: r.status === 429 ? t.meldeLimit : antwort.fehler || t.meldeFehler};
  } catch { return {ok: false, text: t.meldeFehler}; }
}

// Passt zu einer Nutzermeldung in der Liste: was „stimmt noch“ und „ist weg“ jeweils senden. Sonst null.
export function antworten(item, t) {
  if (item.meldeTyp) {
    const aufzug = item.meldeTyp === 'elevator_broken', basis = {art: 'neu', typ: item.meldeTyp, lat: item.lat, lon: item.lon};
    return [[aufzug ? t.nochDefekt : t.nochDa, {...basis, angabe: 'da'}], [aufzug ? t.laeuftWieder : t.istWeg, {...basis, angabe: 'weg'}]];
  }
  if (item.art !== 'elevator' || item.gemeldet !== 'defekt') return null;
  const o = item.meldeObjekt ?? item, basis = {art: 'osm', objekt_typ: o.type, objekt_id: o.id, lat: item.lat, lon: item.lon};
  return [[t.nochDefekt, {...basis, angabe: 'defekt'}], [t.laeuftWieder, {...basis, angabe: 'da'}]];
}

export function createMeldung({settings, t, dialog, form, map, mapEl, storage, onErfolg}) {
  const meldeUrl = settings.meldeUrl;
  const status = form.querySelector('[data-status]');
  const nameFeld = form.querySelector('[data-name]');
  const nameLabel = form.querySelector('[data-name-label]');
  const sendeKnopf = form.querySelector('[data-submit]');
  let ziel = null; // {art, objekt_typ, objekt_id, lat, lon}
  let hindernisZiel = null;
  const teil = n => form.querySelector(n);
  const gewaehltIn = name => form.querySelector('input[name=' + name + ']:checked')?.value;

  // Zeigt nur die Felder, die zur Wahl „Ort“ oder „Hindernis“ passen.
  function umschalten() {
    const h = gewaehltIn('was') === 'hindernis';
    teil('[data-ort]').hidden = h;
    teil('[data-hindernis-neu]').hidden = !h || hindernisZiel.art !== 'neu';
    teil('[data-hindernis-osm]').hidden = !h || hindernisZiel.art !== 'osm';
    nameFeld.hidden = nameLabel.hidden = h || ziel.art !== 'neu';
  }
  form.querySelectorAll('input[name=was]').forEach(i => i.addEventListener('change', umschalten));

  function oeffnen(lat, lon, ort, hindernis) {
    ziel = ort
      ? {art: 'osm', objekt_typ: ort.type, objekt_id: ort.id, lat: ort.lat, lon: ort.lon, name: ort.name}
      : {art: 'neu', lat, lon, name: null};
    hindernisZiel = hindernis
      ? {art: 'osm', objekt_typ: hindernis.type, objekt_id: hindernis.id, lat: hindernis.lat, lon: hindernis.lon}
      : {art: 'neu', lat, lon};
    nameFeld.value = '';
    form.querySelectorAll('input[type=radio]').forEach(i => i.checked = false);
    // Trifft der Doppelklick nur ein Hindernis, ist „Hindernis“ vorgewählt.
    form.querySelector('input[name=was][value=' + (hindernis && !ort ? 'hindernis' : 'ort') + ']').checked = true;
    teil('[data-hindernis-name]').textContent = hindernis ? (t.hindernis?.[hindernis.art] ?? '') : '';
    teil('[data-defekt]').hidden = hindernis?.art !== 'elevator';
    teil('[data-angabe-da]').textContent = hindernis?.art === 'elevator' ? t.angabe_laeuft : t.angabe_da;
    umschalten();
    status.textContent = meldeUrl ? '' : t.meldeKeineUrl;
    sendeKnopf.disabled = !meldeUrl;
    dialog.showModal();
    form.querySelector('input[name=was]:checked').focus();
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if(!ziel)return; // Formular ist nicht geöffnet
    if(!meldeUrl){status.textContent = t.meldeKeineUrl; return;}
    const hindernis = gewaehltIn('was') === 'hindernis';
    const z = hindernis ? hindernisZiel : ziel;
    const feld = !hindernis ? 'stufe' : z.art === 'neu' ? 'typ' : 'angabe';
    const wahl = gewaehltIn(feld);
    if (!wahl) { status.textContent = t.meldeWahl; return; }
    const body = {[feld]: wahl, lat: z.lat, lon: z.lon, art: z.art};
    if (z.art === 'osm') { body.objekt_typ = z.objekt_typ; body.objekt_id = z.objekt_id; }
    if (!hindernis && z.art === 'neu' && nameFeld.value.trim()) body.name = nameFeld.value.trim();
    status.textContent = t.meldeSende;
    const r = await sendeMeldung({meldeUrl, storage, t, pfad: hindernis ? '/api/hindernisse' : '/api/meldungen', body});
    status.textContent = r.text;
    if (r.ok) { onErfolg?.(); setTimeout(() => dialog.close(), 1800); }
  });
  form.querySelector('[data-abbrechen]').addEventListener('click', () => dialog.close());

  return {oeffnen, ziel: () => ziel};
}
