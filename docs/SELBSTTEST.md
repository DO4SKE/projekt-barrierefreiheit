# Selbsttests für Smartphone, Tablet und Screenreader – 0.1.0

Stand: 11.12.2026. Ausschließlich die vorhandene Testinstanz mit **Projekt Barrierefreiheit 0.1.0** verwenden. Keine OSM-Anmeldung oder Bearbeitung erforderlich. Build-, BusyBox- und Desktop-Prüfungen sind abgeschlossen; diese Checkliste erfasst die noch offenen praktischen Geräte- und Hilfsmitteltests. Es liegen hierfür noch keine neuen Benutzerergebnisse vor.

## Vorbereitung

- [ ] Datum, Gerät, Betriebssystem, Browser und gegebenenfalls Screenreader samt Version in der Ergebnisvorlage notieren.
- [ ] Die Anwendung über Home Assistant → Seitenleiste → Projekt Barrierefreiheit öffnen.
- [ ] Mindestens ein echtes Smartphone testen. Ein Tablet und ein zweites Betriebssystem zusätzlich prüfen, soweit verfügbar; fehlende Geräte als **nicht geprüft** festhalten. Eine Gerätefreigabe gilt nur für die tatsächlich geprüften Kombinationen.
- [ ] Für jede Kombination eine eigene Ergebnisvorlage verwenden. Android/Chrome sowie iPhone/iPad mit Safari getrennt protokollieren.

Private Netzwerkadressen, Ingress-URLs, Cookies, Zugangsdaten und Standortdaten nicht öffentlich veröffentlichen. Keine neuen Konten, Rechte oder Ports nur für diese Tests einrichten. Ein Häkchen bedeutet **bestanden**, nicht lediglich ausprobiert; Fehler und ausgelassene Prüfungen in der Ergebnistabelle kennzeichnen.

## 1. Smartphone und Tablet ohne Screenreader

- [ ] **M1 – Start:** Name, Version 0.1.0 und Hinweise sind lesbar. Vor „OSM-Karte laden“ bleibt die Karte leer.
- [ ] **M2 – Hoch- und Querformat:** Texte, Schaltflächen, Erscheinungsbild-Auswahl, Versionsfooter und Quellenlinks bleiben erreichbar; nichts überlappt oder wird abgeschnitten.
- [ ] **M3 – Scrollen:** Außerhalb der Karte lässt sich die Seite mit einem Finger scrollen.
- [ ] **M4 – Karte laden:** Nach Antippen erscheinen Kartenkacheln.
- [ ] **M5 – Touchbedienung:** Die Karte lässt sich mit einem Finger verschieben. Norden, Süden, Westen, Osten und +/− funktionieren zuverlässig und sind gut antippbar. Pinch-Zoom ist in 0.1.0 noch nicht vorgesehen.
- [ ] **M6 – Große Schrift:** Systemschrift beziehungsweise Browserdarstellung deutlich vergrößern. Texte bleiben lesbar und sämtliche Bedienelemente erreichbar. Verwendete Einstellung notieren.
- [ ] **M7 – Erscheinungsbild:** System, Hell und Dunkel ausprobieren. Eine ausdrücklich gewählte Einstellung bleibt nach erneutem Öffnen erhalten. Die OSM-Kacheln dürfen weiterhin hell aussehen.
- [ ] **M8 – Abruf beenden:** „Kartenabruf beenden“ leert die Karte; erneutes Aktivieren funktioniert.
- [ ] **M9 – Verbindungsunterbrechung:** Nach dem Laden WLAN und Mobilfunk kurz ausschalten und die Karte verschieben, bis neue Kacheln benötigt werden. Fehlende Kacheln werden verständlich gemeldet. Verbindung wiederherstellen und Kartenabruf aus-/einschalten: Die Karte funktioniert wieder. Anschließend die ursprünglichen Verbindungseinstellungen wiederherstellen.

M9 setzt eine bereits geladene Anwendung voraus. Eine neue Offline-Sitzung, Offline-Karten und Offline-Erfassung gehören nicht zum Funktionsumfang von 0.1.0. Nur sichtbare Ausschnitte prüfen; keine Kachelarchive, Vorabrufe oder Massendownloads erstellen.

## 2. Screenreader am PC

Beispielsweise NVDA mit Firefox oder Chrome verwenden und die genaue Kombination protokollieren.

- [ ] **P1 – Inhalte:** Projektname, Version, Datenschutzhinweis und der Hinweis auf unbekannte Barrierefreiheitsangaben werden verständlich vorgelesen. Überschriftennavigation funktioniert sinnvoll.
- [ ] **P2 – Bedienelemente:** Kartenaktivierung, Erscheinungsbild, Zoom und Richtungen haben eindeutige Namen. Der aktive beziehungsweise inaktive Kartenabruf ist erkennbar.
- [ ] **P3 – Tastatur:** Mit Tab alle Bedienelemente und Quellenlinks erreichen; mit Umschalt+Tab zurückgehen. Keine Fokusfalle, insbesondere beim Verlassen der Karte.
- [ ] **P4 – Sprunglink:** „Zur Kartenbedienung“ erreichen und auslösen. Der Fokus springt sinnvoll zur Bedienung.
- [ ] **P5 – Kartenfokus:** Im passenden Fokus-/Formularmodus funktionieren Pfeiltasten und +/−. Im Lesemodus bleiben die Screenreader-Befehle nutzbar.
- [ ] **P6 – Browserzoom:** Strg+Plus/Minus funktioniert auch bei Kartenfokus.
- [ ] **P7 – Ansagen:** Positions-/Zoomänderungen und ein Kachelausfall gemäß M9 werden verständlich gemeldet, ohne dauernde oder störende Wiederholungen. Fehlende oder doppelte Ansagen notieren.
- [ ] **P8 – Sichtbarer Fokus:** Bei zusätzlicher Sichtkontrolle ist jederzeit erkennbar, welches Element fokussiert ist. Falls dafür keine Sichtkontrolle verfügbar ist, ausdrücklich „nicht geprüft“ eintragen.

## 3. Mobiler Screenreader

TalkBack unter Android beziehungsweise VoiceOver unter iOS verwenden; jede verfügbare Kombination getrennt erfassen.

- [ ] **S1 – Reihenfolge:** Durch Wischen alle Inhalte und Bedienelemente in sinnvoller Reihenfolge erreichen.
- [ ] **S2 – Aktivierung:** Karte per Doppeltipp aktivieren und deaktivieren; Name und Zustand sind verständlich.
- [ ] **S3 – Bedienung:** Erscheinungsbild, Zoom und alle Richtungsschaltflächen bedienen. Die Richtungsbedienung funktioniert auch, wenn der Screenreader Ziehgesten übernimmt.
- [ ] **S4 – Karte verlassen:** Die Karte wieder verlassen und nachfolgende Quellenlinks erreichen.
- [ ] **S5 – Darstellung und Ansagen:** Hoch-/Querformat und große Schrift erneut prüfen. Keine unerreichbaren Elemente oder störenden Doppelansagen.

## 4. Ergänzende Sichtprüfung

- [ ] **K1 – Betriebssystem-Kontrastdesign:** Mit einem echten Betriebssystem-Kontrastdesign prüfen, ob Texte, Auswahl, Schaltflächen und Tastaturfokus erkennbar bleiben. Design und Betriebssystem notieren. Die bereits erfolgte Browser-Simulation ersetzt diesen Test nicht.

## Ausfüllbare Ergebnisvorlage

Diesen Abschnitt je Geräte-/Browser-/Hilfsmittelkombination kopieren. Die Vorlage ist noch kein durchgeführter Test. Zulässige Ergebnisse: **bestanden / Fehler / nicht geprüft**. Nicht zutreffende Abschnitte als „nicht geprüft“ mit Begründung kennzeichnen, nicht als bestanden zählen.

### Testdurchlauf

| Angabe | Eintrag |
| --- | --- |
| Durchlauf-ID | … |
| Datum / Uhrzeit | … |
| Prüfende Person (optional Kürzel) | … |
| Projektversion / geprüfter Quellstand, soweit bekannt | 0.1.0 / … |
| Gerät / Modell | … |
| Betriebssystem / Version | … |
| Browser oder HA-App / Version | … |
| Screenreader / Version / verwendeter Modus | … |
| Schriftgröße / Browservergrößerung | … |
| Kontrastdesign / Erscheinungsbild | … |
| Getestete Ausrichtung | … |

### Ergebnisse je Prüfschritt

Die erwarteten Ergebnisse stehen bei den gleichnamigen IDs in der Checkliste oben. Für einen Fehler zusätzlich das Detailprotokoll ausfüllen.

| ID | Ergebnis | Beobachtung / Fehler-ID / Grund für „nicht geprüft“ |
| --- | --- | --- |
| M1 | nicht geprüft | … |
| M2 | nicht geprüft | … |
| M3 | nicht geprüft | … |
| M4 | nicht geprüft | … |
| M5 | nicht geprüft | … |
| M6 | nicht geprüft | … |
| M7 | nicht geprüft | … |
| M8 | nicht geprüft | … |
| M9 | nicht geprüft | … |
| P1 | nicht geprüft | … |
| P2 | nicht geprüft | … |
| P3 | nicht geprüft | … |
| P4 | nicht geprüft | … |
| P5 | nicht geprüft | … |
| P6 | nicht geprüft | … |
| P7 | nicht geprüft | … |
| P8 | nicht geprüft | … |
| S1 | nicht geprüft | … |
| S2 | nicht geprüft | … |
| S3 | nicht geprüft | … |
| S4 | nicht geprüft | … |
| S5 | nicht geprüft | … |
| K1 | nicht geprüft | … |

### Detailprotokoll für einen Fehler

Für jeden Fehler separat kopieren:

- **Fehler-ID / betroffene Prüfschritt-ID:** …
- **Durchlauf-ID:** …
- **Ausgangszustand:** …
- **Genaue Bedienfolge einschließlich Tasten/Gesten und Screenreader-Modus:** …
- **Erwartetes Ergebnis:** …
- **Tatsächliche Beobachtung / möglichst genauer Ansagetext:** …
- **Reproduzierbarkeit (z. B. 3 von 3 Versuchen):** …
- **Auswirkung (z. B. Bedienung unmöglich, nur erschwert, Darstellung):** …
- **Hilfreicher Alternativweg, falls vorhanden:** …
- **Nachweis, optional und ohne private Daten:** …
- **Nachtest nach Korrektur – Datum / Quellstand / Ergebnis:** …

### Zusammenfassung des Durchlaufs

- **Bestanden / Fehler / nicht geprüft (Anzahl):** … / … / …
- **Nicht verfügbare Geräte oder Hilfsmittel:** …
- **Offene Fehler-IDs und noch benötigte Nachtests:** …
- **Ursprüngliche Verbindungs-/Darstellungseinstellungen wiederhergestellt:** …

## Grenzen und weitere offene Abnahme

Die Rasterkarte bietet in 0.1.0 noch keine per Screenreader abfragbare Ortsliste. Einzelne Straßen/Orte lassen sich deshalb nicht als zugängliche Objekte abfragen. Das ist eine dokumentierte Grenze, keine bestandene gleichwertige Kartennutzung für blinde Menschen.

Das bekannte Ingress-Abmeldeverhalten bleibt ein separater offener Sicherheitsbefund: Eine bereits gültige direkte Ingress-Sitzung wurde durch HA-Abmeldung nicht sofort beendet. Nichtadmin-App-Nutzung und sichtbare Verwaltungsroutensperren sind bereits geprüft und müssen für diese Checkliste nicht wiederholt werden. Weitere technische Nachweisgrenzen sind der vollständige Offline-Neustart mit verständlichem Fehlerverhalten, eine reale Browserspeichersperre und direkt aus HA erhobene Image-/Paket-/Prozessnachweise. Daraus entsteht keine Verpflichtung zu Offline-Karten oder neuen Berechtigungen.

Details: [Abnahmecheckliste](ABNAHME.md), [Nichtadmin-Test](NICHTADMIN-TEST.md), [Testbericht](../TESTBERICHT.md) und [aktueller Entwicklungsstatus](../DEVELOPMENT_STATUS.md). Fehler vor einer vollständigen Abnahme bewerten und beheben. Erfolgreiche Selbsttests allein bedeuten noch keine uneingeschränkte Sicherheits- oder Barrierefreiheitsfreigabe. Weitere Funktionsphasen bleiben bis zur erfolgreichen Abnahme und erneutem Entwicklungsauftrag ausgesetzt.

## Protokollierter Durchlauf MOB-2026-12-11-01

Geführter Smartphone-Test: M1 bis M8 laut Benutzerbericht bestanden. Testumgebung ergänzt; Chrome-Version unbekannt. M6 nach Benutzerklarstellung einschließlich Anzeigegröße geprüft und bestanden; kein Nachtest offen. M7 für aktuell dunkles Smartphone-Systemdesign bestätigt. M9 als Fehler M9-01 dokumentiert: defekte Bildsymbole statt verständlicher App-Fehlermeldung; Wiederherstellung erfolgreich. Die leere allgemeine Vorlage oben bleibt unverändert.

### Testumgebung

| Angabe | Eintrag |
| --- | --- |
| Durchlauf-ID | MOB-2026-12-11-01 |
| Datum / Uhrzeit | Beginn 11.12.2026; tatsächliche Testuhrzeit noch unbekannt |
| Projektversion / Quellstand | 0.1.0 laut bestätigter Anzeige; konkreter Quellstand unbekannt |
| Gerät / Modell | Google Pixel 9a |
| Betriebssystem / Version | Android 17 (Benutzerangabe) |
| Browser oder HA-App / Version | Google Chrome; Version unbekannt |
| Screenreader / Modus | aus (Benutzerangabe) |
| Schriftgröße / Browservergrößerung | Systemschrift auf größter Stufe geprüft; dabei nur Adresszeile sichtbar größer. Benutzer stellt anschließend klar, dass auch die separate Anzeigegröße mit vergrößerter Ansicht bereits geprüft wurde; Lesbarkeit und Erreichbarkeit in Hoch-/Querformat bestätigt. Ursprüngliche Größe laut vorheriger Rückmeldung wiederhergestellt. Genaue Anzeigegrößenstufe nicht angegeben. |
| Kontrastdesign / Erscheinungsbild | Hell/Dunkel in der Anwendung geprüft; Dunkel nach Neuladen erhalten. HA-Benutzereinstellung laut Benutzer standardmäßig Dunkel. Smartphone nach Benutzerkontrolle auf „Dunkles Design“ eingestellt. Systemdarstellung der Anwendung ebenfalls dunkel; Abgleich für diese aktuelle Einstellung bestätigt. Automatischer Wechsel bei Änderung des Systemdesigns nicht separat geprüft. |
| Ausrichtung | Hoch- und Querformat geprüft (M2, Benutzerbericht) |

### Ergebnisse

| ID | Ergebnis | Beobachtung / Fehler-ID / Grund |
| --- | --- | --- |
| M1 | bestanden | Benutzer bestätigt: Projektname, Version 0.1.0 und Hinweise lesbar; „OSM-Karte laden“ erreichbar; Karte vor Aktivierung leer. |
| M2 | bestanden | Benutzer bestätigt: Im Hoch- und Querformat alles lesbar und erreichbar; keine Überlappungen oder abgeschnittenen Inhalte. |
| M3 | bestanden | Benutzer bestätigt: Außerhalb der Kartenfläche zuverlässiges Scrollen nach oben und unten im Hoch- und Querformat, ohne Festhängen. |
| M4 | bestanden | Benutzer bestätigt: Nach Antippen von „OSM-Karte laden“ erscheinen Kartenkacheln mit Straßen und Ortsnamen. Karte bleibt für M5 aktiviert. |
| M5 | bestanden | Benutzer bestätigt: Karte mit einem Finger verschiebbar; alle Richtungsschaltflächen und +/− funktionieren zuverlässig. |
| M6 | bestanden | Benutzer stellt ausdrücklich klar: Auch die Anzeigegröße wurde bereits geprüft, nachdem die Unterscheidung zur Schriftgröße erkannt wurde. Zuvor gemeldetes Ergebnis „Alles erfüllt“ mit lesbaren und erreichbaren Inhalten im Hoch-/Querformat entsprechend ergänzt. Kein weiterer M6-Nachtest nötig. Genaue Anzeigegrößenstufe nicht angegeben. |
| M7 | bestanden | Hell/Dunkel funktionieren; Dunkel nach Neuladen erhalten. Benutzer bestätigt nach Kontrolle „Dunkles Design“ am Smartphone; zuvor gemeldete dunkle Systemdarstellung der Anwendung passt dazu. Bestanden für diesen aktuellen Systemzustand, kein Nachweis eines automatischen Wechsels zwischen beiden Systemdesigns. |
| M8 | bestanden | Benutzer bestätigt: Nach „Kartenabruf beenden“ wird die Karte leer; nach erneutem „OSM-Karte laden“ erscheinen die Kacheln wieder. |
| M9 | Fehler | M9-01: Benutzer meldet bei fehlenden Kacheln blattähnliche Symbole und stellt ausdrücklich klar, dass keine Textmeldung der Kartenanwendung erschien. Screenshot bestätigt Symbole nicht geladener Bilder; sichtbarer HA-Verbindungshinweis ist keine Kartenfehlermeldung. Nach Wiederherstellung der Verbindung und erneuter Aktivierung laden die Kacheln wieder. |
| P1 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P2 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P3 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P4 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P5 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P6 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P7 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P8 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| S1 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| S2 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| S3 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| S4 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| S5 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| K1 | nicht geprüft | Noch nicht angeleitet oder geprüft. |

### Zusammenfassung

- Bestanden / Fehler / nicht geprüft: **8 / 1 / 14**.
- Offener Fehler: M9-01 (verständliche Kartenfehlermeldung fehlt im beobachteten Smartphone-Ablauf); Wiederherstellung bestanden. Keine weitere M9-Ergebnisrückfrage erforderlich. Nächster Abschnitt: Screenreader, verfügbare Kombination noch abzustimmen. Chrome-Version unbekannt.
- Keine Screenshots, privaten Netzwerkadressen oder Standortdaten erforderlich.

### Fehler M9-01 – Fehlende verständliche Kartenfehlermeldung

- **Prüfschritt / Durchlauf:** M9 / MOB-2026-12-11-01.
- **Umgebung:** Google Pixel 9a, Android 17, Chrome (Version unbekannt), Screenreader aus.
- **Bedienfolge:** Bereits geladene App offen lassen, Verbindung unterbrechen und Karte zu fehlenden Kacheln verschieben; anschließend Verbindung wiederherstellen und Kartenabruf aus-/einschalten.
- **Erwartung:** Verständliche Textmeldung der Kartenanwendung bei fehlgeschlagenem Kachelabruf.
- **Beobachtung:** Stattdessen blattähnliche Symbole nicht geladener Bilder in den Kacheln. Benutzer stellt ausdrücklich klar: keine entsprechende Textmeldung. Screenshot zeigt defekte Bildsymbole sowie gesonderte Browser-/HA-Verbindungshinweise. Die Verbindungshinweise ersetzen keine verständliche Kartenfehlermeldung.
- **Wiederherstellung:** Benutzer bestätigt erfolgreiche Kachelanzeige nach erneuter Verbindung und Aktivierung.
- **Auswirkung:** Fehlender verständlicher Hinweis auf den Kachelausfall; M9 insgesamt nicht bestanden.
- **Nachweis:** Benutzerbericht und im Chat bereitgestellter Screenshot. Screenshot wegen enthaltener privater Instanzadresse nicht ins Repository übernommen.
- **Reproduzierbarkeit / Ursache:** Ein Benutzerablauf dokumentiert; Ursache noch zu untersuchen.
- **Korrektur / Nachtest:** offen.

## Protokollierter Durchlauf TALKBACK-2026-12-11-01

Eigener Durchlauf für die geänderte Hilfsmittelkombination; die vorherigen Smartphone-Ergebnisse ohne Screenreader bleiben im Durchlauf MOB-2026-12-11-01 erhalten. S1 bis S4 laut Benutzerbericht funktional bestanden. Zusätzlicher Bedienungsbefund TB-01: Wiederholung des bereits vorgelesenen Textes an der aktiven Kartenabruf-Schaltfläche. S5 durchgeführt: Darstellung/Bedienung bestanden, wegen bereits bekannter Wiederholungsansage TB-01 insgesamt mit Fehler bewertet.

### Testumgebung

| Angabe | Eintrag |
| --- | --- |
| Durchlauf-ID | TALKBACK-2026-12-11-01 |
| Datum / Uhrzeit | 11.12.2026; genaue Testuhrzeit unbekannt |
| Projektversion / Quellstand | 0.1.0; konkreter Quellstand nicht separat ermittelt |
| Gerät / Betriebssystem | Google Pixel 9a / Android 17 (bisherige Benutzerangaben) |
| Browser | Google Chrome; Version unbekannt |
| Hilfsmittel / Modus | TalkBack eingeschaltet (Benutzerbestätigung); Version unbekannt |
| Darstellung / Ausrichtung | Mit vergrößerter Anzeige im Hoch- und Querformat geprüft; alles erreichbar/bedienbar. Anzeigegröße laut Benutzer wiederhergestellt; genaue Stufe nicht angegeben. |

### Ergebnisse

| ID | Ergebnis | Beobachtung / Fehler-ID / Grund |
| --- | --- | --- |
| S1 | bestanden | Benutzer bestätigt: TalkBack erreicht alle genannten Inhalte in nachvollziehbarer Reihenfolge; kein Hängenbleiben im Kartenbereich. |
| S2 | bestanden | Aktivieren und Beenden per Doppeltipp funktionieren; TalkBack sagt die jeweilige Aktion verständlich an. Zusätzlich TB-01: Bei aktivierter Karte und „Kartenabruf beenden“ wird laut Benutzer der ganze bereits vor Aktivierung vorgelesene Text erneut angesagt. |
| S3 | bestanden | Benutzer bestätigt: Erscheinungsbild, +/− und alle Richtungsschaltflächen mit TalkBack erreichbar und per Doppeltipp bedienbar. |
| S4 | bestanden | Benutzer bestätigt: Kartenbereich in beiden Richtungen verlassbar, Quellenlinks und Versionsangabe ohne Probleme erreichbar. |
| S5 | Fehler | Benutzer bestätigt: Auch mit vergrößerter Anzeige im Hoch-/Querformat alles erreichbar und bedienbar, Anzeigegröße wiederhergestellt. Keine weiteren Ansageprobleme außer TB-01. Darstellungs-/Bedienungsteil bestanden; wegen bestätigter Wiederholungsansage TB-01 insgesamt nicht fehlerfrei. |

### Zusammenfassung

- TalkBack-Abschnitt: **4 bestanden / 1 Fehler / 0 nicht geprüft**. S5 enthält den bereits bekannten Befund TB-01; kein zusätzlicher neuer Fehler.
- TalkBack-Testabschnitt vollständig durchgeführt; TB-01 vor Freigabe korrigieren und nachtesten. Nächster Abschnitt P1 am PC: Verfügbarkeit eines PC-Screenreaders noch zu klären.
- M9-01 aus dem Smartphone-Durchlauf bleibt offen; kein weiterer M6-Nachtest nötig.

### Bedienungsbefund TB-01 – Wiederholter Beschreibungstext

- **Prüfschritt / Durchlauf:** Beobachtet bei S2 / TALKBACK-2026-12-11-01; für Ansagenprüfung S5 mitführen.
- **Beobachtung:** Bei aktivierter Karte an „Kartenabruf beenden“ wird laut Benutzer der gesamte Text erneut vorgelesen, der schon vor Aktivierung angesagt wurde. Die Aktion selbst wird verständlich angesagt und funktioniert.
- **Auswirkung:** Unnötig lange, wiederholte Ansage erschwert die Bedienung. S2 funktional bestanden, Befund trotzdem offen.
- **Wortlaut / Reproduzierbarkeit:** Nicht separat wörtlich aufgezeichnet; ein Benutzerbericht. Keine erneute Wiedergabe durch den Benutzer nötig, um den Befund zu erfassen.
- **Quellprüfung:** Die Aktivierungsschaltfläche verweist in beiden Zuständen mit aria-describedby auf den Datenschutzhinweis. Das ist ein möglicher Zusammenhang, noch kein durch einen TalkBack-Nachtest bestätigter Ursachenbeweis.
- **Korrektur / Nachtest:** offen; Produktcode unverändert.

## Protokollierter Durchlauf PC-2026-12-11-01

Benutzer bestätigt: NVDA läuft und spricht. Das bestätigt die Sprachausgabe, noch kein Ergebnis für P1. Eigener PC-/NVDA-Durchlauf, getrennt von Smartphone und TalkBack.

### Testumgebung

| Angabe | Eintrag |
| --- | --- |
| Durchlauf-ID | PC-2026-12-11-01 |
| Datum / Uhrzeit | Beginn 11.12.2026; genaue Testuhrzeit unbekannt |
| Projektversion / Quellstand | Testversion 0.1.0 vorgesehen; PC-Anzeige noch zu bestätigen |
| Gerät / Betriebssystem | PC / Windows; Modell und Windows-Version nicht angegeben |
| Browser / Version | Google Chrome (Benutzerbestätigung); Version unbekannt |
| Screenreader / Version | NVDA läuft und spricht laut Benutzer; konkrete Version noch nicht bestätigt. Offizielle Downloadseite zeigte bei Vorbereitung 2026.3.2. |
| Ausführungsart / NVDA-Taste | Laufende temporäre nvda_noUIAccess-Version in Temp-Pfad beobachtet. NVDA-Tastaturansicht direkt geprüft: Desktoplayout; Feststelltaste, Nummernblock-Einfügen und Einfügen aktiviert. Ohne Einstellungsänderung geschlossen. |
| Schriftgröße / Kontrast / Zoom | nicht angegeben |

### Ergebnisse

| ID | Ergebnis | Beobachtung / Fehler-ID / Grund |
| --- | --- | --- |
| P1 | nicht geprüft | Prüfung unterbrochen, kein vollständiger Nachweis: Benutzer verneint auch nach direkt ausgelöstem fortlaufendem Vorlesen die vollständige Ausgabe. Letzte genaue Teilansage des Datenschutzhinweises endet nach „Ohne“. Tastaturansage jedes eingegebenen Buchstabens stört den Benutzer. NVDA über Beenden-Dialog geschlossen; kein erfolgreicher P1-Nachweis. Ursache der unvollständigen Ausgabe ungeklärt, kein gesicherter App-Fehler. |
| P2 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P3 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P4 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P5 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P6 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P7 | nicht geprüft | Noch nicht angeleitet oder geprüft. |
| P8 | nicht geprüft | Noch nicht angeleitet oder geprüft. |

### Zusammenfassung

- PC-Abschnitt: **0 bestanden / 0 Fehler / 8 nicht geprüft**.
- PC-Prüfung vorerst unterbrochen. NVDA beendet (Aktion „Beenden“ bestätigt, Dialog anschließend geschlossen). Keine weiteren NVDA-Versuche oder erneutes Einschalten ohne erneuten Benutzerwunsch. P1 bleibt offen; P2–P8 nicht begonnen.
- Bisherige Befunde M9-01 und TB-01 bleiben offen; keine bestandenen PC-Tests vorwegnehmen.

### Abbruch der NVDA-Sitzung

Benutzer bestätigt ausdrücklich, dass auch der direkt ausgelöste Vorleseablauf nicht vollständig funktioniert, und meldet störende Ansage jedes eingegebenen Buchstabens. Daraufhin NVDA über Einfügen+Q geöffneten Beenden-Dialog mit ausgewählter Aktion „Beenden“ bestätigt; Dialog anschließend nicht mehr vorhanden. Keine Einstellungen verändert, keine erfolgreiche P1-Ausgabe behauptet. Weitere PC-Prüfungen ausgesetzt; Benutzer nicht erneut mit denselben Tastentests belasten.

## Quellkorrekturen M9-01 / TB-01 – Nachtest ausstehend

Beide Befunde im neuen Quellstand innerhalb 0.1.0 bearbeitet; automatisierte Regressionen ergänzt. [Technische Änderungen und Nachweise](UI-KORREKTUREN-0.1.0.md). Die Korrekturen sind inzwischen auf HA installiert (11.12.2026 02:52:37 Europe/Berlin). Desktop-Nachtest: Fehlerhinweis bei simuliertem Offline-Kachelausfall sichtbar/beständig, defekte Bilder ausgeblendet, Wiederherstellung nach erneutem Aktivieren erfolgreich; Umschalterstruktur korrigiert. Die oben protokollierten Ergebnisse bleiben historisch gültig; M9-01 und S5/TB-01 erst nach tatsächlichem Pixel-/TalkBack-Nachtest als abgenommen bewerten. NVDA bleibt ausgeschaltet, P1 offen.
