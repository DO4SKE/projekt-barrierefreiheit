// Der Zugang bleibt nur im Eingabefeld. Alle Werte werden als Text eingesetzt, nie als HTML.
const $ = s => document.querySelector(s);
const ARTEN = {kerb_high: 'Hoher Bordstein', steps_no_ramp: 'Treppe ohne Rampe', barrier: 'Sperre oder Engstelle', construction: 'Baustelle', elevator_broken: 'Aufzug defekt'};
const ANGABEN = {da: 'vorhanden', weg: 'nicht mehr da', defekt: 'defekt', yes: 'zugänglich', limited: 'eingeschränkt', no: 'nicht zugänglich'};

// Bei Aufzügen heißt „da“ je nach Eintrag „läuft“ oder „defekt“.
const wort = (o, k) => o.aufzug && k !== 'defekt' ? (o.art === 'neu' && k === 'da' ? 'defekt' : 'läuft') : ANGABEN[k];

async function anfrage(pfad, body) {
  const r = await fetch(pfad, {method: body ? 'POST' : 'GET', headers: {Authorization: 'Bearer ' + $('#token').value}, body: body && JSON.stringify(body)});
  if (!r.ok) throw Error(r.status === 401 ? 'Passwort nicht richtig.' : 'Fehler ' + r.status);
  return r.json();
}

function knopf(text, pfad, body) {
  const b = document.createElement('button');
  b.type = 'button'; b.textContent = text;
  b.onclick = async () => {
    try { await anfrage(pfad, body); await laden(); } catch (e) { $('#status').textContent = e.message; }
  };
  return b;
}

const tag = ms => new Date(ms).toLocaleString('de-DE', {day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit'}) + ' Uhr';
// Wann gemeldet, ob auf der Karte zu sehen und bis wann.
function frist(o) {
  if (!('sichtbar' in o)) return '';
  return [o.letzte_ms ? 'zuletzt gemeldet: ' + tag(o.letzte_ms) : '',
    o.abgelaufen ? 'abgelaufen, nicht mehr auf der Karte' : !o.sichtbar ? 'noch nicht auf der Karte' : o.ablauf_ms ? 'auf der Karte bis ' + tag(o.ablauf_ms) : 'auf der Karte, ohne Ablauf'].filter(Boolean).map(t => '; ' + t).join('');
}

function eintrag(o, titel, gruppe, freigaben) {
  const li = document.createElement('li'), link = document.createElement('a');
  const stimmen = Object.entries(o.stimmen).map(([k, n]) => wort(o, k) + ': ' + n).join(', ');
  li.append(titel + ' (' + stimmen + (o.status === 'freigegeben' ? '; freigegeben' : '') + frist(o) + ') ');
  link.href = 'https://www.openstreetmap.org/?mlat=' + o.lat + '&mlon=' + o.lon + '#map=19/' + o.lat + '/' + o.lon;
  link.target = '_blank'; link.rel = 'noopener noreferrer'; link.textContent = 'Auf der Karte ansehen';
  li.append(link, ' ');
  const pfad = 'admin/' + gruppe + '/' + encodeURIComponent(o.schluessel);
  if (o.status !== 'freigegeben' || o.abgelaufen) for (const [text, body] of freigaben) li.append(knopf(text, pfad, {aktion: 'freigeben', ...body}), ' ');
  if (o.sichtbar) li.append(knopf('Erledigt', pfad, {aktion: 'erledigt'}), ' ');
  li.append(knopf(gruppe === 'hindernisse' ? 'Ablehnen und sperren' : 'Ablehnen', pfad, {aktion: 'ablehnen'}));
  return li;
}

async function laden() {
  try {
    const {hindernisse} = await anfrage('admin/hindernisse');
    const {orte} = await anfrage('admin/offen');
    $('#hindernisse').replaceChildren(...hindernisse.map(o => eintrag(o,
      o.art === 'neu' ? ARTEN[o.typ] : (o.aufzug ? 'Aufzug ' : 'Hindernis ') + o.objekt_typ + ' ' + o.objekt_id, 'hindernisse',
      Object.keys(o.stimmen).map(k => ['Freigeben: ' + wort(o, k), {angabe: k}]))));
    $('#orte').replaceChildren(...orte.map(o => eintrag(o, o.name || (o.art === 'neu' ? 'Neuer Ort' : o.objekt_typ + ' ' + o.objekt_id), 'orte',
      Object.keys(o.stimmen).map(k => ['Freigeben: ' + ANGABEN[k], {stufe: k}]))));
    $('#status').textContent = hindernisse.length || orte.length ? 'Geladen.' : 'Keine Meldungen.';
  } catch (e) { $('#status').textContent = e.message; }
}
$('#laden').onclick = laden;
