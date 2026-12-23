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

export function createMeldung({settings, t, dialog, form, map, mapEl, storage, onErfolg}) {
  const meldeUrl = settings.meldeUrl;
  const status = form.querySelector('[data-status]');
  const nameFeld = form.querySelector('[data-name]');
  const nameLabel = form.querySelector('[data-name-label]');
  const sendeKnopf = form.querySelector('[data-submit]');
  let ziel = null; // {art, objekt_typ, objekt_id, lat, lon}

  function oeffnen(lat, lon, ort) {
    ziel = ort
      ? {art: 'osm', objekt_typ: ort.type, objekt_id: ort.id, lat: ort.lat, lon: ort.lon, name: ort.name}
      : {art: 'neu', lat, lon, name: null};
    nameFeld.hidden = nameLabel.hidden = ziel.art !== 'neu';
    nameFeld.value = '';
    form.querySelectorAll('input[name=stufe]').forEach(i => i.checked = false);
    status.textContent = meldeUrl ? '' : t.meldeKeineUrl;
    sendeKnopf.disabled = !meldeUrl;
    dialog.showModal();
    form.querySelector('input[name=stufe]').focus();
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if(!ziel)return; // Formular ist nicht geöffnet
    if(!meldeUrl){status.textContent = t.meldeKeineUrl; return;}
    const gewaehlt = form.querySelector('input[name=stufe]:checked');
    if (!gewaehlt) { status.textContent = t.meldeWahl; return; }
    const token = melderKennzeichen(storage);
    if (!token) { status.textContent = t.meldeSpeicher; return; }
    const body = {token, stufe: gewaehlt.value, lat: ziel.lat, lon: ziel.lon, art: ziel.art};
    if (ziel.art === 'osm') { body.objekt_typ = ziel.objekt_typ; body.objekt_id = ziel.objekt_id; }
    if (ziel.art === 'neu' && nameFeld.value.trim()) body.name = nameFeld.value.trim();
    status.textContent = t.meldeSende;
    try {
      const r = await fetch(meldeUrl + '/api/meldungen', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
      const antwort = await r.json().catch(() => ({}));
      if (r.status === 201) { status.textContent = t.meldeDank; onErfolg?.(); setTimeout(() => dialog.close(), 1800); }
      else if (r.status === 429) status.textContent = t.meldeLimit;
      else status.textContent = antwort.fehler || t.meldeFehler;
    } catch {
      status.textContent = t.meldeFehler;
    }
  });
  form.querySelector('[data-abbrechen]').addEventListener('click', () => dialog.close());

  return {oeffnen, ziel: () => ziel};
}
