# Projekt Barrierefreiheit

Version **0.1.0**, experimentelles quelloffenes Kartengrundgerüst (eigener Anwendungscode: MIT; BusyBox-Abhängigkeit und Backport: GPL-2.0-only).

Für alle Menschen: körperliche, visuelle, auditive und kognitive Bedürfnisse sowie relevante Informationen für neurodivergente Menschen gehören zum Projektziel. Diese erste Version zeigt ausschließlich eine OSM-Hintergrundkarte. Sie enthält noch keine auswertbaren Barrierefreiheitsinformationen. Fehlende Angaben bleiben unbekannt.

## Start

Voraussetzung für lokalen Betrieb: Node.js 22 oder neuer, empfohlen 24. Keine npm-Installation notwendig.

    node app/server.mjs

Anschließend http://127.0.0.1:8099 öffnen. Nur lesend, ohne Home Assistant. Tests:

    node --test tests/*.test.mjs

Installation in einer separaten Home-Assistant-OS-Testinstanz: [INSTALLATION.md](INSTALLATION.md).

## Enthalten

Interaktive OSM-Rasterkarte, Verschieben per Ziehen, Pfeiltasten oder Schaltflächen; Zoom per +/−; responsives Layout; System-/Hell-/Dunkel-Modus; Versionsanzeige; deutsche Oberfläche; Ingress-Konfiguration für AMD64. Kartenabruf ist zunächst aus. Keine Standortbestimmung und keine Schreiboperationen.

## Aufbau

- app/config.yaml, app/Dockerfile: installierbare Home-Assistant-App als lokaler Build.
- app/server.mjs: unabhängig nutzbarer HTTP-Server mit Ingress-Zugriffsschutz.
- app/public/: Browseroberfläche, Projektion und Kartenkomponente, Einstellungen, deutsche Sprachressource.
- tests/: automatisierte Unit-, HTTP- und UI-Strukturtests ohne externe Netzwerkzugriffe.
- .github/workflows/: Tests, AMD64-Build und Container-Sperrtest in CI.
- docs/: Architektur, Abhängigkeiten, Quellen und Abnahmecheckliste; [Konzept Bereiche mit Angaben](docs/ZONENKONZEPT.md) (noch nicht umgesetzt).

[Lastenheft](LASTENHEFT.md) · [Roadmap](ROADMAP.md) · [Änderungen](CHANGELOG.md) · [Testbericht](TESTBERICHT.md) · [Entwicklungsregeln](AGENTS.md)

## Daten, Datenschutz und Grenzen

OSM-Daten © OpenStreetMap-Mitwirkende, ODbL: https://www.openstreetmap.org/copyright. Der MIT-Code umfasst keine OSM-Kacheln. Bei bewusster Kartenaktivierung lädt der Browser sichtbare Kacheln direkt von tile.openstreetmap.org; IP-Adresse, Browserdaten, Herkunfts-Origin und Kartenausschnitt werden dabei übertragen. Normales Browser-Caching bleibt aktiv. Kein Prefetch, Service Worker, Offlinearchiv, Nominatim oder OSM-API-Aufruf. Öffentliche Kacheln haben keine Verfügbarkeitsgarantie; für größeren Betrieb eigene Infrastruktur prüfen.

Theme-Auswahl wird ausschließlich lokal im Browser gespeichert. Kartenmittelpunkt und Ansichten werden nicht persistent gespeichert oder serverseitig protokolliert. Im geteilten Browser ist die Theme-Einstellung gemeinsam. Die Karte selbst bietet keine semantische Ortsliste; die Anwendung ist noch keine vollständig auf WCAG-Konformität geprüfte Lösung. OSM-Kartenstil bleibt auch im dunklen Modus unverändert und lesbar.

## Stand der HA-Abnahme

0.1.0 wurde auf einer separaten AMD64-Testinstanz installiert und über Ingress/Seitenleiste geprüft. Zwei dabei gefundene Fehler (S6-Umgebung und Browserzoom bei Kartenfokus) sind im aktuellen Quellstand korrigiert. Im aktuellen Quellstand bestehen 15 automatisierte Node-Tests; zusätzlicher realer Chromium-Fixturetest in CI. Die vollständige Geräte-/Screenreader- und Sicherheitsabnahme ist noch offen; Einzelheiten im TESTBERICHT.md.

Repository: https://github.com/DO4SKE/projekt-barrierefreiheit

Konkrete verbleibende Geräte- und Screenreaderprüfungen: [Selbsttest](docs/SELBSTTEST.md).

Sicherheitsprüfung und verbleibende Befunde: [Sicherheitsbericht](docs/SICHERHEITSPRUEFUNG.md). Die dort beschriebenen Korrekturen wurden am 11.12.2026 auf ausdrücklichen Auftrag in die lokale HA-Testinstallation übernommen und nachgetestet. Vorbereitung des [Nichtadmin-Tests](docs/NICHTADMIN-TEST.md).

Nichtadmin-Nachtest: App-Nutzung und sichtbare Verwaltungsgrenzen bestanden. Eine bereits gültige direkte Ingress-Sitzung blieb jedoch nach HA-Abmeldung bis zum Ende der privaten Browsersitzung erreichbar. Deshalb bleibt die vollständige Sicherheitsabnahme offen; [Ergebnis und Sitzungsgrenze](docs/NICHTADMIN-TEST.md).

Wiederaufnahmestand und abgeschlossenes Rolloutprotokoll: [DEVELOPMENT_STATUS.md](DEVELOPMENT_STATUS.md). Es wurde ausschließlich Version 0.1.0 bearbeitet.

BusyBox-Sicherheitsbackport innerhalb 0.1.0 implementiert und binär geprüft: [Backport, Quellen und Wartung](docs/BUSYBOX-BACKPORT.md). Rohbefunde bleiben sichtbar; kein handlungsrelevanter bekannter Scanbefund nach exakter Einzelbewertung. Originaler Datumstest zeigt eine vorbestehende, nachgewiesen unveränderte Einschränkung. Sofortiger HA-Logout-Entzug bleibt offen: [Befundbewertung](docs/BEFUNDBEWERTUNG.md). Aktueller Installationsstand in DEVELOPMENT_STATUS.md.

Aktuelle UI-Korrekturen innerhalb 0.1.0: [M9-01 und TB-01](docs/UI-KORREKTUREN-0.1.0.md). Fehlerregion unabhängig von Positionsmeldungen, defekte Kachelbilder ausgeblendet und wiederholte Datenschutzbeschreibung der Umschalttaste entfernt. Dieser UI-Stand wurde auf HA erfolgreich neu gebaut (11.12.2026 02:52:37 Europe/Berlin) und am Desktop einschließlich gezieltem Kachelausfall/Wiederherstellung nachgetestet. Manuelle Pixel-/TalkBack-Nachtests stehen noch aus; Einzelheiten im Testbericht.
