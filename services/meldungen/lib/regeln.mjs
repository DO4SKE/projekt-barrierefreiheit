// Freigaberegeln für Nutzermeldungen. Reine Funktionen, ohne Datenbank.
// Eine Meldung wird automatisch freigegeben, wenn genügend verschiedene Melder
// dieselbe Stufe angeben und es keinen Widerspruch gibt. Sonst entscheidet ein Admin.

export const AUTO_FREIGABE_ANZAHL = 3;   // verschiedene Melder mit gleicher Stufe
export const MELDUNG_GUELTIG_TAGE = 180; // ältere Meldungen zählen nicht mehr
export const STUFEN = ['yes', 'limited', 'no'];

// meldungen: [{ melder: string, stufe: string, alter_tage: number }]
export function bewerte(meldungen, werte = STUFEN) {
  const aktuell = meldungen.filter(m => m.alter_tage <= MELDUNG_GUELTIG_TAGE && werte.includes(m.stufe));
  if (aktuell.length === 0) return { status: 'offen', stufe: null, quelle: null };
  const stufen = new Set(aktuell.map(m => m.stufe));
  const melder = new Set(aktuell.map(m => m.melder)).size;
  if (stufen.size === 1 && melder >= AUTO_FREIGABE_ANZAHL) {
    return { status: 'freigegeben', stufe: [...stufen][0], quelle: 'auto' };
  }
  // Widerspruch oder zu wenige Stimmen: bleibt offen für die Prüfung durch einen Admin.
  return { status: 'offen', stufe: null, quelle: null };
}

// Hindernis-Meldungen laufen ab. Fristen ab der letzten Meldung oder Freigabe; ohne Eintrag bleibt eine Meldung bestehen.
const TAG = 86400_000;
export const FRISTEN = {elevator_broken: 7 * TAG, construction: 28 * TAG, barrier: 28 * TAG};
// Eine einzelne Meldung „Aufzug defekt“ erscheint sofort, aber unbestätigt und nur so lange.
export const UNBESTAETIGT = TAG;
// So viele verschiedene Melder nehmen eine freigegebene Meldung zurück; eine unbestätigte fällt schon bei einem.
export const RUECKNAHME_ANZAHL = 3;
// Umkreis in Metern, in dem eine neue Meldung derselben Art als Bestätigung zählt.
export const UMKREIS = {elevator_broken: 10, kerb_high: 10, steps_no_ramp: 10, barrier: 25, construction: 25};

// Stimmen: [{melder, stufe, erstellt_ms}]; zeile: Eintrag aus „hindernisse“.
// Störungen (neue Hindernisse und „defekt“ an einem OSM-Aufzug) haben einen Verlauf, andere Angaben nicht (null).
export function stoerung(zeile, stimmen) {
  if (zeile.art === 'neu') return {typ: zeile.typ, pro: 'da'};
  if (zeile.angabe === 'weg') return null;
  return zeile.angabe === 'defekt' || stimmen.some(s => s.stufe === 'defekt') ? {typ: 'elevator_broken', pro: 'defekt'} : null;
}
export function verlauf(zeile, stimmen, jetzt) {
  const s = stoerung(zeile, stimmen);
  if (!s) return null;
  const frei = zeile.status === 'freigegeben' && zeile.angabe === s.pro;
  const pro = stimmen.filter(x => x.stufe === s.pro);
  const letzte = Math.max(0, ...pro.map(x => x.erstellt_ms), frei ? zeile.aktualisiert_ms : 0);
  const gegen = new Set(stimmen.filter(x => x.stufe !== s.pro && x.erstellt_ms >= letzte).map(x => x.melder)).size;
  const frist = FRISTEN[s.typ] ?? null;
  const zaehlt = frist ?? MELDUNG_GUELTIG_TAGE * TAG;
  const melder = new Set(pro.filter(x => jetzt - x.erstellt_ms <= zaehlt).map(x => x.melder)).size;
  // Zu Ende ist ein Verlauf, wenn seine Frist vorbei ist; danach beginnt die Zählung neu.
  const zuEnde = !letzte || (frei && frist === null ? false : jetzt - letzte > zaehlt);
  const dauer = frei ? frist : UNBESTAETIGT;
  const ablauf = dauer === null ? null : letzte + dauer;
  const sichtbar = !zuEnde && (frei || s.typ === 'elevator_broken') && (ablauf === null || jetzt <= ablauf) && gegen < (frei ? RUECKNAHME_ANZAHL : 1);
  return {...s, frei, letzte, gegen, melder, zuEnde, ablauf, sichtbar};
}
// Gilt eine Ablehnung noch? Bei Hindernissen mit Frist nur so lange wie diese, sonst dauerhaft.
export function gesperrt(zeile, stimmen, jetzt) {
  if (zeile.status !== 'abgelehnt') return false;
  const frist = FRISTEN[stoerung(zeile, stimmen)?.typ];
  return !frist || jetzt - zeile.aktualisiert_ms <= frist;
}
// Was die Karte zeigt, sonst null. Der Zeitpunkt wird auf die volle Stunde gerundet.
export function anzeige(zeile, stimmen, jetzt) {
  const {schluessel, art, objekt_typ, objekt_id, lat, lon, typ} = zeile;
  const kopf = {schluessel, art, objekt_typ, objekt_id, lat, lon, typ};
  if (zeile.status === 'abgelehnt') return null;
  const v = verlauf(zeile, stimmen, jetzt);
  if (!v) return zeile.status === 'freigegeben' ? {...kopf, angabe: zeile.angabe, bestaetigt: true, widerspruch: false} : null;
  if (!v.sichtbar) return null;
  return {...kopf, angabe: v.pro, bestaetigt: v.frei && !v.gegen, widerspruch: v.gegen > 0, gemeldet: new Date(Math.floor(v.letzte / 3600_000) * 3600_000).toISOString()};
}
