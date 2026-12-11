# Abnahme 0.1.0 – Stand 11.12.2026

Umgebung: separate bereitgestellte Testinstanz, Home Assistant OS 18.4 (amd64/qemux86-64), Core 2026.12.1, Supervisor 2026.12.0; Chrome unter Windows. Details und Grenzen: ../TESTBERICHT.md.

## Erfolgreich geprüft

- [x] Übertragung über File Explorer und Ingress, ohne zusätzliche Hostport-Zuordnung.
- [x] Lokale App erkannt, AMD64-Build und Installation durch Supervisor erfolgreich.
- [x] App-Start und expliziter App-Neustart, danach erneuter Ingress-Aufruf erfolgreich.
- [x] Eigenständiger Seitenleisteneintrag führt zur Version 0.1.0.
- [x] Echte OSM-Kartendarstellung nach Aktivierung, Zoomschaltflächen und Richtungsschaltfläche.
- [x] Pfeiltasten, Tastaturzoom, Ziehen und Verlassen der Karte per Tab im Desktop-Browser.
- [x] Hell/Dunkel sichtbar, Theme nach Neuladen erhalten.
- [x] Sichtprüfung mit 200 und 400 Prozent Browserzoom: Umbruch und Erreichbarkeit von Bedienelementen, Text und Attribution.
- [x] Browserzoom bleibt auch bei Kartenfokus verfügbar; Regression behoben und geprüft.
- [x] Keine Projekt-App-Hostports oder Zusatzrechte konfiguriert.
- [x] Dateimanager nach Übertragung gestoppt und dessen Autostart deaktiviert.
- [x] Elf lokale automatisierte Tests bestanden; kein OSM-Schreiben implementiert.

## Noch offen

- [ ] Echte Smartphones/Tablets, Touchhardware, weitere Browser; Geräte und Versionen protokollieren.
- [x] Vollständige Tab-Reihenfolge, Skip-Link, Chromium forced-colors und rechnerische CSS-Kontraste.
- [ ] Echte Screenreader und Betriebssystem-Kontrastdesigns gemäß SELBSTTEST.md.
- [x] Nichtadmin-App-Nutzung, Kontorolle, getrennte Sitzung und sichtbare Verwaltungsroutensperren auf HA geprüft.
- [ ] Sofortigen Entzug der Ingress-Sitzung bei HA-Abmeldung klären: direkter Ingress blieb bis zum Ende der privaten Sitzung erreichbar. Siehe NICHTADMIN-TEST.md.
- [x] Netzwerkprüfung: keine externen Requests vor Aktivierung; nur benötigte Kacheln; Referer-Origin und Cache; keine neuen Kachelanfragen nach Deaktivierung.
- [x] Simulierter Kachelausfall mit Wiederherstellung; gesperrtes localStorage im VM-Test.
- [ ] Vollständiger Offline-Neustart und reale Browserspeichersperre.
- [x] Zugriff aus separatem CI-Container mit gefälschten Proxy-Headern abgewiesen, ohne Hostports.
- [ ] Entsprechenden Nachweis aus einem anderen HA-Container ohne neue Rechte erbringen.
- [x] Digest, Node-/Alpine-Version und tatsächliche Prozess-UID im unabhängigen CI-Build erfasst.
- [x] Image-Schwachstellenscan des korrigierten CI-Images, Nachweise und versionsgebundene Einzelbewertungen dokumentiert.
- [x] Sicherheitskorrekturen auf ausdrücklichen Auftrag in HA übernommen; AMD64-Neubau, Ingress und Bedienung nachgetestet.
- [ ] Werte direkt aus dem HA-Build erfassen; keine Gleichsetzung mit CI-Digest/Paketinventar.
- [x] BusyBox-CVE durch eigenen Backport innerhalb 0.1.0 korrigiert, binär/in CI geprüft und auf HA neu gebaut/nachgetestet. Vorbestehender Datumstestfehler ausdrücklich dokumentiert; keine neue Datumsregression.
- [x] CI im tatsächlichen öffentlichen Repository erfolgreich ausgeführt.
- [ ] Offene Punkte nachtragen und vollständige Abnahme dokumentieren.

Weitere Funktionsphasen bleiben bis zur erfolgreichen vollständigen Abnahme und erneutem Entwicklungsauftrag ausgesetzt.

Details: [Sicherheitsprüfung](SICHERHEITSPRUEFUNG.md) und [Nichtadmin-Test](NICHTADMIN-TEST.md).

## Benutzerprüfungen auf Google Pixel 9a

- [x] M1–M8 mit Android 17 / Chrome laut Benutzer geprüft und bestanden, einschließlich Anzeigegröße.
- [ ] M9-01: verständliche Textmeldung im Quellstand korrigiert, tatsächlicher Pixel-Nachtest nach erfolgter Installation offen; Wiederherstellung funktioniert.
- [x] TalkBack S1–S4 laut Benutzer geprüft und funktional bestanden.
- [ ] S5 / TB-01: Darstellung und Bedienung auch bei vergrößerter Anzeige bestanden; Verknüpfung für unnötige Wiederholungsansage im Quellstand entfernt; TalkBack-Nachtest nach erfolgter Installation offen. Keine weiteren Ansageprobleme gemeldet.
- [ ] P1–P8 mit PC-Screenreader: NVDA temporär eingerichtet, P1 wegen unvollständiger Ansage/Bedienungsschwierigkeiten unterbrochen, NVDA wieder beendet; Ursache offen.
- [ ] K1 mit echtem Betriebssystem-Kontrastdesign. Tablet/weitere Plattformen bleiben separat ungeprüft.

Benutzerprotokolle: [SELBSTTEST.md](SELBSTTEST.md). Diese Ergebnisse gelten für die dokumentierte Kombination; keine automatische Übertragung auf andere Geräte/Hilfsmittel.

- [x] M9-01/TB-01 im Quellstand 0.1.0 korrigiert und mit 15 Node-Tests sowie zwölf realen Chromium-Prüfungen in CI #14 geprüft; AMD64-/Container-/Scannachweise bestanden.
- [x] UI-Stand auf ausdrücklichen Auftrag auf HA installiert (11.12.2026 02:52:37 Europe/Berlin), Desktop-Kachelausfall/Wiederherstellung und Umschalterstruktur geprüft; File Explorer gestoppt, keine zusätzlichen Ports/Rechte.
- [ ] M9/S5 auf Pixel/TalkBack mit dem installierten UI-Stand nachtesten.
