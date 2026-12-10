# Entwicklungsstatus – Projekt Barrierefreiheit 0.1.0

Stand: 11.12.2026, während des ausdrücklich autorisierten Sicherheitsrollouts auf die isolierte HA-Testinstanz. Diese Datei bei Unterbrechungen zuerst lesen und nach jedem wesentlichen Arbeitsschritt aktualisieren. Kein Beginn von 0.2.0.

## Aktuell als Nächstes fortsetzen

1. Abschließender Neubau der Projekt-App wurde am 11.12.2026 über Steuerung → Menü → Neu aufbauen beauftragt. Im Supervisor-Protokoll auf den neuesten erfolgreichen Build und Start prüfen; nicht erneut parallel auslösen.
2. Finaler Nachtest: ungültiges Ziel über Ingress → HTTP 400 mit lesbarer Meldung „Fehlerhaftes Anfrageziel.“, danach /health → HTTP 200; Ingress/Seitenleiste, Version, Kartenaktivierung, Zoom/Verschieben und Hell/Dunkel. App-Portkonfiguration prüfen; keine Ports oder Rechte ergänzen.
3. File Explorer danach stoppen, Autostart aus lassen. Projekt-App soll laufen. Dokumentation korrigieren, GitHub und ZIP samt Prüfsumme aktualisieren. Elf lokale Tests bestehen bereits für die beiden neuen Meldungen; nach weiteren funktionalen Änderungen erneut prüfen.

Die abschließenden Meldungen wurden auf HA in server.mjs gespeichert; File Explorer bestätigte „server.mjs erfolgreich gespeichert“. Wegen der langen Unterbrechung war die Ingress-Sitzung zunächst abgelaufen (401). Regulärer Aufruf des File Explorers über Home Assistant erneuerte sie; danach Speicherung erfolgreich. Kein neuer Benutzer oder Zugangsschlüssel angelegt. Der Quelltext in der lokalen Datei ist der maßgebliche Stand.

## Bereits abgeschlossen – nicht erneut entwickeln

- Vollständiges MIT-Repository, deutsche Dokumentation und Grundgerüst 0.1.0. Öffentliches Repository: https://github.com/DO4SKE/projekt-barrierefreiheit.
- Lokaler Git-/GitHub-Stand vor diesem Rollout: 88a0d732734356226f5433a3ef6783110b076b88. Aktuell lokal geändert: app/server.mjs (nur zwei Fehlertexte), zusätzlich diese Statusdatei.
- Ursprüngliche HA-Installation, Seitenleiste/Ingress, AMD64-Build, Karte, Zoom, Verschieben, Themes, 200/400-Prozent-Zoom, Tastatur/Skip-Link, Chromium forced-colors, CSS-Kontraste und Browser-Netzwerkverhalten geprüft.
- Frühere Fehler behoben: Mercator-Rückrechnung, S6-Umgebung mit with-contenv, Browserzoom-Modifikatoren. Nicht zurücksetzen.
- Sicherheitskorrekturen: ungültige rohe URL-Ziele werden abgefangen; Alpine-3.24-Pakete beim Build aktualisiert; ungenutztes tempio entfernt. Elf automatisierte Tests bestehen.
- CI: unabhängiger AMD64-Build, UID 65534, fremder Container mit gefälschten Proxy-Headern → 403. Grype 0.122.1 mit überprüfter Prüfsumme. Letzter geprüfter vollständiger CI-Lauf: https://github.com/DO4SKE/projekt-barrierefreiheit/actions/runs/48617630779.
- Scan: roh 0 kritisch / 1 hoch / 4 mittel. Zwei genaue Nichtbetroffenheitsbewertungen (SQLite-CLI fehlt; ada-libs nicht Ada.cx). Drei mittlere Paketbefunde zum selben BusyBox-CVE bleiben offen. Details und Nachweise in docs/SICHERHEITSPRUEFUNG.md und docs/security/.
- Nichtadmin-Test: reguläres separates Betreiberkonto, App-Nutzung und sichtbare Verwaltungsroutensperren bestanden. Kein Backend-Schreibversuch. Konto abgemeldet, Inkognito-Fenster geschlossen, Eigentümersitzung erhalten.
- Abmeldegrenze: direkter Ingress bleibt im bisherigen Browserkontext nach HA-Logout erreichbar; frische private Sitzung nach Schließen aller privaten Fenster → 401. Nicht als bestanden deklarieren; keine HA-Authentisierungseinstellungen ändern. Details in docs/NICHTADMIN-TEST.md.

## Sicherheitsrollout: tatsächlicher HA-Stand

- Benutzer hat Installation der Sicherheitskorrekturen und Nachtest ausdrücklich beauftragt. Separate bereitgestellte HA-Testinstanz, lokale App-ID `local_projekt_barrierefreiheit`. Keine Produktionsinstanz bearbeiten.
- Vorhandenen File Explorer nur vorübergehend gestartet, ausschließlich Ingress. Keine aktive Hostport-Zuordnung auf seiner Konfigurationsseite. Er läuft momentan noch und muss am Ende wieder gestoppt werden.
- Auf HA gespeichert: Dockerfile mit `apk upgrade --no-cache && apk add --no-cache nodejs && rm -f /usr/bin/tempio` und server.mjs mit abgefangenem URL-Parserfehler, zunächst noch alten Umlaut-Fehlertexten.
- Erster autorisierter Neubau: Supervisor meldet am 10.12.2026 19:52:12 Europe/Berlin erfolgreiches AMD64-Build/Rebuild und anschließenden Start des neuen Images. App-Protokoll: Webserver gestartet. Ingress zeigt 0.1.0.
- Praktisch im Chrome-Netzwerkpanel geprüft: gezielt ungültiges Anfrageziel → HTTP 400 Bad Request; anschließend Health-Endpunkt → HTTP 200 OK. Kein Absturz.
- Dabei erkannt: HA-Ingress liefert Klartext ohne charset weiter; die Umlaut-Fehlermeldung wurde falsch dargestellt. Lokal beide relevanten Meldungen durch korrektes Deutsch ohne Umlaute ersetzt; elf Tests danach bestanden. Diese letzte Textkorrektur wurde am 11.12.2026 auf HA gespeichert; abschließender Neubau und Nachtest stehen noch aus.
- DevTools inzwischen geschlossen. Browser maximiert. Normaler Eigentümer-Chrome vorhanden; File-Explorer-Editor lädt gerade. Im Editor niemals Strg+L für URLs verwenden (Ace kann es abfangen); Alt+D verwenden. Bei UI-Eingaben aktuelle Ansicht prüfen.
- Keine privaten Instanzadressen, Ingress-URLs, Cookies, Tokens oder Zugangsdaten in diese Datei oder andere veröffentlichte Dateien übernehmen. Keine HAR-Datei speichern. Keine Terminal-/Hostzugänge oder neuen Berechtigungen für zusätzliche Nachweise einrichten.

## Verbleibende Abnahmegrenzen

- Echte Smartphones/Tablets, Screenreader und Betriebssystem-Kontrastdesigns gemäß docs/SELBSTTEST.md.
- Tatsächlicher HA-Image-Digest/Paketinventar und Prozess-UID direkt aus dem HA-Host nicht ausgelesen; CI-Nachweise sind nicht identisch mit HA-Nachweisen.
- Vollständiger Offline-Neustart und reale Browserspeichersperre nicht getestet; gezielter Kachelausfall und Speicherfehler im VM-Test bereits geprüft.
- Offener BusyBox-Befund und fortbestehende Ingress-Sitzung nach Logout. Keine vollständige Sicherheits-/Barrierefreiheitsfreigabe behaupten.

## Verbindlicher Rahmen

Nur Projekt Barrierefreiheit 0.1.0; keine zusätzlichen Ports, Rechte, Produktions-OSM-Schreibzugriffe oder weiteren Entwicklungsphasen. Fehlende Informationen bleiben unbekannt. AGENTS.md beachten. Benutzerautorisierung für diesen gezielten Rollout liegt vor; keine erneute Freigabe dafür nötig.
