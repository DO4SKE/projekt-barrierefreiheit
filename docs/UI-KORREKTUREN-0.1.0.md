# Korrekturen M9-01 und TB-01 innerhalb 0.1.0

## M9-01: Kachelausfall

Der Positionsstatus wurde nach 600 ms aktualisiert. Der alte Kachelfehler verwendete dieselbe Textregion und konnte durch spätere Kartenbewegungen oder Größenänderungen wieder überschrieben werden. Neue Regressionen reproduzieren das gegen den vorherigen Quellstand.

Der Fehler steht jetzt in einer eigenen, bereits beim Seitenstart vorhandenen Live-Region direkt vor der Kartenfläche. Sie ist sichtbar, verwendet `role="status"`, `aria-live="polite"` und `aria-atomic="true"` und enthält die bestehende deutsche Fehlermeldung einschließlich Wiederherstellungshinweis. Positionsmeldungen schreiben nicht in diese Region; ausstehende Positionsansagen werden beim Kachelfehler abgebrochen und bis zum bewussten Beenden unterdrückt. Die sichtbaren Koordinaten werden weiter aktualisiert.

Pro aktiver Kartenabruf-Sitzung wird die Fehlermeldung einmal gesetzt. Mehrere fehlschlagende Kacheln erzeugen deshalb keinen Meldungssturm. Defekte Bilder werden ausgeblendet. Verspätete Fehler bereits entfernter Bilder werden ignoriert. Beenden und erneutes Aktivieren setzen den Fehler zurück und erzeugen neue Bildobjekte; die nächsten Fehler werden bei Bedarf wieder gemeldet. Keine automatischen Wiederholungsabrufe, Offline-Kachelarchive oder zusätzlichen OSM-Anfragen außerhalb des sichtbaren Ausschnitts.

Die Meldung bleibt absichtlich bis zum bewussten Beenden des Abrufs erhalten. Ein erfolgreicher Teilabruf oder Verschieben in bereits gecachte Bereiche beweist nicht, dass die Verbindung vollständig wiederhergestellt wurde.

## TB-01: wiederholter Datenschutzhinweis

Die Umschaltschaltfläche hatte dauerhaft `aria-describedby="privacy"`. Dadurch konnte der komplette Datenschutzhinweis auch bei „Kartenabruf beenden“ erneut vorgelesen werden. Diese explizite Beschreibungsverknüpfung wurde entfernt. Der Hinweis bleibt unverändert vor der Schaltfläche im normalen Lesefluss sichtbar und zugänglich. Die beiden eindeutigen Aktionsnamen bleiben erhalten. `aria-pressed="false"` kennzeichnet jetzt bereits den Anfangszustand; beim Umschalten wird der Zustand weiterhin aktualisiert. `aria-controls="map"` bezeichnet die gesteuerte Karte.

Das verhindert die durch unsere Markierung angeforderte Wiederholungsbeschreibung. Ob eine konkrete TalkBack-/Browserkombination darüber hinaus eigene Ansagen erzeugt, muss auf dem echten Gerät nachgetestet werden.

## Prüfungen und Grenzen

- Vier neue integrierte Node-Regressionsprüfungen führen die wirklichen Karten-/App-Skripte mit einem DOM-/Timer-Testersatz aus: Fehlerbeständigkeit/Positionsrennen, mehrere Fehler ohne Wiederholungsansage, ausgeblendete Bilder ohne automatische Wiederholungsabrufe, verspätete Ereignisse und Neustart sowie Datenschutz-/Aktions-/Zustandssemantik. Gegen alten Quellstand alle vier fehlgeschlagen, mit Korrektur bestanden; insgesamt 15 Node-Tests.
- Zusätzlich echter Headless-Chromium-Test: lokales HTTP-Fixture liefert zunächst 404 für Bildkacheln und anschließend lokale SVG-Bilder. Er prüft DOM, CSS, Live-Region-Mutationen, Resize/Zoom/Verschieben, Zustände, Beenden/Neustart und Erholung. Keine externen Kartenabrufe; nur dynamischer Loopback-Testlistener, keine zusätzliche HA-/Hostportfreigabe. Kein Sandbox-Bypass, keine Chrome-Erweiterung oder Remote-Debugging-Port.
- Der lokale Windows-Headless-Start endet in dieser Ausführungsumgebung mit Code 2147483651 ohne Testresultat. Das ist kein bestandener Browserlauf. CI muss den echten Browsertest bestehen. Ausführungsstand im [Entwicklungsstatus](../DEVELOPMENT_STATUS.md) und [Testbericht](../TESTBERICHT.md).
- Keine neuen npm- oder Laufzeitabhängigkeiten. Browserprüfung benötigt den bereits auf dem CI-Runner vorhandenen Google-Chrome-Browser; lokal kann `CHROME_BIN` auf eine vorhandene Chromium-/Chrome-Datei zeigen. `node scripts/browser-regression.mjs`; normale Tests: `node --test tests/*.test.mjs`.
- Version, HA-Konfiguration, Ports, Rechte und BusyBox-Backport bleiben unverändert. Keine OSM-Schreibfunktion, kein 0.2.0. Der ursprüngliche Codeauftrag veränderte die installierte HA-App nicht; inzwischen ist der unten dokumentierte autorisierte Rollout abgeschlossen. M9 und S5/TB-01 sind noch auf Pixel/TalkBack nachzutesten. P1 und die Ingress-Abmeldegrenze bleiben separat offen; NVDA bleibt ausgeschaltet.

## Erfolgreicher Abschluss der automatisierten Prüfung

[CI #14](https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48691725244) für Code 505c4e460f1b4aded5a79910ab8324fab2ca5ebf vollständig erfolgreich: 15 Node-Tests, zwölf Prüfungen im echten Chromium-Browser, AMD64-Build, BusyBox-Regression, Containergrenzen und Scanner. [Testnachweis](ui-fix-tests.json), [Scannachweis](security/scan-ui-fixes.json), ausführliche Ergebnisse im [Testbericht](../TESTBERICHT.md). Rohzählung 0 kritisch / 1 hoch / 4 mittel; nach dokumentierter Einzelbewertung keine handlungsrelevanten bekannten Scanbefunde. Nach diesem CI-Abschluss folgte der autorisierte HA-Rollout; echte Pixel-/TalkBack-Nachtests noch offen.

## UI-Rollout und Desktop-Nachtest – 11.12.2026

Ausdrücklich autorisierter Rollout des in CI #14 geprüften Codes **505c4e460f1b4aded5a79910ab8324fab2ca5ebf**, weiterhin Version **0.1.0**. Über den vorhandenen File Explorer und ausschließlich Ingress den vollständigen App-Ordner übertragen: 15 Dateien sowie app/backport/public jeweils als Completed angezeigt. Supervisor bestätigt frischen AMD64-Build ab **02:52:34** und erfolgreichen Neubau am **11.12.2026 02:52:37 Europe/Berlin**. Startprotokoll enthält „Projekt Barrierefreiheit: Webserver gestartet.“; neue Oberfläche über die HA-Seitenleiste/Ingress nach vollständigem Browser-Neuladen erreichbar.

| Prüfung über Windows/Chrome | Tatsächliches Ergebnis |
| --- | --- |
| Start/Version/Datenschutz | 0.1.0; Karte zunächst leer, Datenschutztext weiterhin vor der Aktivierung sichtbar und im Accessibility-Baum vorhanden |
| Aktivieren/Bedienen | Sichtbare OSM-Kacheln mit Straßen/Ortsnamen; Zoom 6 → 7, Ostverschiebung 10.4515° → 11.5501° erfolgreich |
| M9-01 gezielt | Nur diesen Tab über DevTools Network Offline geschaltet, Cache vorübergehend deaktiviert; Abruf beendet/erneut aktiviert. Eigene verständliche deutsche Fehlermeldung samt Wiederherstellungshinweis sichtbar vor der Karte, als Status im Accessibility-Baum |
| Fehlerbeständigkeit | Hinweis nach weiterem Zoom und Ostverschiebung sowie über mehrere Beobachtungen deutlich länger als 600 ms weiterhin sichtbar; Karte ohne defekte Bildsymbole. Kein vollständiger Offline-Seitenneustart durchgeführt |
| Wiederherstellung | Keine Drosselung/Online zurückgesetzt, Cacheeinstellung wiederhergestellt, DevTools geschlossen. Beenden leert Fehlerhinweis und Karte; erneutes Aktivieren lädt Kacheln wieder ohne Fehlermeldung |
| TB-01 Struktur | Aktualisierte Schaltfläche als Ein-/Aus-Button mit jeweils passendem Aktionsnamen im Accessibility-Baum; keine Datenschutzbeschreibung am Button. Datenschutztext separat erhalten. Keine echte TalkBack-/NVDA-Sprachausgabe in diesem Nachtest |
| Themes/Neuladen | Hell und Dunkel sichtbar wirksam; Dunkel nach Neuladen erhalten. Kartenabruf nach Neuladen wieder aus |
| Laufzeitkonfiguration | HA meldet „Diese App hat keine Konfigurationsoptionen.“; keine zusätzlichen Ports oder Rechte eingerichtet |
| Aufräumen | File Explorer bestätigt Gestoppt, Autostart/Watchdog aus; Projekt-App funktionsfähig mit deaktiviertem Kartenabruf hinterlassen. NVDA nicht gestartet |

Der gezielte Browser-Nachtest für M9-01 ist bestanden. Der strukturelle TB-01-Nachtest ist bestanden; tatsächliche TalkBack-Ansagen bleiben auf dem Pixel nachzutesten. Historische negative Smartphone-/TalkBack-Ergebnisse werden nicht nachträglich überschrieben. Keine Gleichsetzung der CI-Imagewerte mit dem nicht direkt ausgelesenen HA-Imageinventar. Ingress-Abmeldegrenze, P1–P8, K1 und sonstige bereits dokumentierte Geräte-/Abnahmegrenzen bleiben bestehen. Keine Version 0.2.0 begonnen.
