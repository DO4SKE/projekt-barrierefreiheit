# Abnahme 0.1.0 – Stand 10.12.2026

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
- [x] Zehn lokale automatisierte Tests bestanden; kein OSM-Schreiben implementiert.

## Noch offen

- [ ] Echte Smartphones/Tablets, Touchhardware, weitere Browser; Geräte und Versionen protokollieren.
- [x] Vollständige Tab-Reihenfolge, Skip-Link, Chromium forced-colors und rechnerische CSS-Kontraste.
- [ ] Echte Screenreader und Betriebssystem-Kontrastdesigns gemäß SELBSTTEST.md.
- [ ] Nichtadmin-Benutzer im isolierten HA testen, ohne unnötige Berechtigungen anzulegen.
- [x] Netzwerkprüfung: keine externen Requests vor Aktivierung; nur benötigte Kacheln; Referer-Origin und Cache; keine neuen Kachelanfragen nach Deaktivierung.
- [x] Simulierter Kachelausfall mit Wiederherstellung; gesperrtes localStorage im VM-Test.
- [ ] Vollständiger Offline-Neustart und reale Browserspeichersperre.
- [ ] Abweisenden Zugriff aus einem anderen internen Container praktisch prüfen, ohne Hostportfreigabe. Lokal ist die Peer-Sperre automatisiert geprüft.
- [x] Digest, Node-/Alpine-Version und tatsächliche Prozess-UID im unabhängigen CI-Build erfasst.
- [ ] Entsprechende Werte direkt aus dem HA-Build erfassen; Image-Schwachstellenscan durchführen.
- [x] CI im tatsächlichen öffentlichen Repository erfolgreich ausgeführt.
- [ ] Offene Punkte nachtragen und vollständige Abnahme dokumentieren.

Weitere Funktionsphasen bleiben bis zur erfolgreichen vollständigen Abnahme und erneutem Entwicklungsauftrag ausgesetzt.
