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
